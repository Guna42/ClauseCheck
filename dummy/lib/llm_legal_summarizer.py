import sys
import os
import re
import html
import json
import pdfplumber
import spacy
import requests
from dotenv import load_dotenv

if hasattr(sys.stdin, "reconfigure"):
    sys.stdin.reconfigure(encoding="utf-8", errors="replace")
if hasattr(sys.stdout, "reconfigure"):
    sys.stdout.reconfigure(encoding="utf-8", errors="replace")
if hasattr(sys.stderr, "reconfigure"):
    sys.stderr.reconfigure(encoding="utf-8", errors="replace")

# ============================================================
# PDF TEXT EXTRACTION
# ============================================================
print("DEBUG: USING UPDATED PYTHON SUMMARIZER (Groq/UTF-8)", file=sys.stderr)

def clean_html_text(text):
    """Strip HTML tags/entities from Indian Kanoon judgment markup."""
    if not text:
        return ""
    if "<" in text and ">" in text:
        text = re.sub(r"<script[^>]*>.*?</script>", " ", text, flags=re.DOTALL | re.IGNORECASE)
        text = re.sub(r"<style[^>]*>.*?</style>", " ", text, flags=re.DOTALL | re.IGNORECASE)
        text = re.sub(r"<[^>]+>", " ", text)
    text = html.unescape(text)
    text = re.sub(r"[ \t\r\f\v]+", " ", text)
    text = re.sub(r"\n\s*\n+", "\n\n", text)
    return text.strip()

def extract_text_from_pdf(pdf_path):
    text = ""
    with pdfplumber.open(pdf_path) as pdf:
        for page in pdf.pages:
            page_text = page.extract_text()
            if page_text:
                text += page_text + "\n"
    return text

# ============================================================
# TEXT TRIMMING (TOKEN SAFETY)
# ============================================================

def trim_text(text, max_chars=4000):
    if len(text) > max_chars:
        return text[:max_chars]
    return text

# ============================================================
# ENTITY EXTRACTION
# ============================================================

def extract_entities(text, nlp):
    doc = nlp(text)

    persons = set()
    organizations = set()
    courts = set()
    dates = set()

    for ent in doc.ents:
        if ent.label_ == "PERSON":
            persons.add(ent.text)

        elif ent.label_ == "ORG":
            organizations.add(ent.text)
            if "court" in ent.text.lower():
                courts.add(ent.text)

        elif ent.label_ == "DATE":
            dates.add(ent.text)

    return {
        "persons": list(persons),
        "organizations": list(organizations),
        "courts": list(courts),
        "dates": list(dates)
    }

# ============================================================
# PROMPT BUILDER (FULL VERSION – SAME AS YOURS)
# ============================================================

def build_prompt(text, entities):
    prompt = f"""You are a legal assistant. Analyze the following legal document and generate a structured summary in this format:

LEGAL CASE SUMMARY
============================================================

**CASE INFORMATION:**
- Case Name: [Extract if possible]
- Case Number: [Extract if possible]
- Court: {', '.join(entities['courts']) or '[Extract if possible]'}
- Date Filed: {entities['dates'][0] if entities['dates'] else '[Extract if possible]'}
- Current Status: [Extract if possible]

**PARTIES:**
- Persons Involved: {', '.join(entities['persons']) or '[Extract if possible]'}
- Organizations Involved: {', '.join(entities['organizations']) or '[Extract if possible]'}
- Plaintiff's Counsel: [Extract if possible]
- Defendant's Counsel: [Extract if possible]

**CASE TYPE:**
- Legal Area: [Extract if possible]
- Specific Claims: [Extract if possible]

**SUMMARY OF FACTS:**
[Extract if possible]

**EVIDENCE:**
- Documentary Evidence: [Extract if possible]
- Witness Testimony: [Extract if possible]
- Physical Evidence: [Extract if possible]
- Expert Testimony: [Extract if possible]

**LEGAL ARGUMENTS:**
- Plaintiff's Arguments: [Extract if possible]
- Defendant's Arguments: [Extract if possible]

**KEY ISSUES:**
[Extract if possible]

**PROCEDURAL HISTORY:**
[Extract if possible]

**VERDICT / DECISION:**
[Extract if possible]

**IMPORTANT DATES:**
[Extract if possible]

**NOTABLE POINTS:**
[Extract if possible]

Document:
{text}
"""
    return prompt

# ============================================================
# GROQ / OPENROUTER API CALL
# ============================================================

def call_llm_api(prompt, groq_key=None, openrouter_key=None):
    if groq_key:
        url = "https://api.groq.com/openai/v1/chat/completions"
        headers = {
            "Authorization": f"Bearer {groq_key}",
            "Content-Type": "application/json",
        }
        model = os.getenv("GROQ_MODEL_NAME", "openai/gpt-oss-120b")
    else:
        url = "https://openrouter.ai/api/v1/chat/completions"
        headers = {
            "Authorization": f"Bearer {openrouter_key}",
            "Content-Type": "application/json",
            "HTTP-Referer": "http://localhost",
            "X-Title": "Legal Document Summarizer",
        }
        model = "mistralai/mistral-7b-instruct"

    payload = {
        "model": model,
        "messages": [
            {"role": "user", "content": prompt}
        ],
        "temperature": 0.2,
    }
    if groq_key:
        payload["max_completion_tokens"] = 3000
        if "gpt-oss" in model:
            payload["reasoning_effort"] = "low"
            payload["include_reasoning"] = False
    else:
        payload["max_tokens"] = 900

    response = requests.post(url, headers=headers, data=json.dumps(payload), timeout=60)

    if response.status_code != 200:
        print(f"LLM API error ({response.status_code}): {response.text}", file=sys.stderr)
        return "Summary could not be generated due to API limits."

    data = response.json()
    content = (data["choices"][0]["message"].get("content") or "").strip()
    if not content:
        print(f"LLM returned empty content: {data}", file=sys.stderr)
        return "Summary could not be generated (empty model response)."
    return content


# ============================================================
# MAIN FUNCTION
# ============================================================

def main():
    load_dotenv()
    if not os.getenv("GROQ_API_KEY") and not os.getenv("OPENROUTER_API_KEY"):
        server_env = os.path.join(os.path.dirname(__file__), "..", "server", ".env")
        if os.path.exists(server_env):
            load_dotenv(server_env)

    groq_key = (os.getenv("GROQ_API_KEY") or "").strip()
    openrouter_key = (os.getenv("OPENROUTER_API_KEY") or "").strip()
    if not groq_key and not openrouter_key:
        print("Error: GROQ_API_KEY or OPENROUTER_API_KEY not found in environment.", file=sys.stderr)
        sys.exit(1)

    nlp = spacy.load("en_core_web_sm")

    # Read input
    if len(sys.argv) > 1 and sys.argv[1].lower().endswith(".pdf"):
        text = extract_text_from_pdf(sys.argv[1])
    else:
        text = sys.stdin.read()

    # Clean HTML tags (if from Indian Kanoon) and trim safely before NLP + API
    text = clean_html_text(text)
    if not text:
        print("Error: No readable text found in document.", file=sys.stderr)
        sys.exit(1)

    text = trim_text(text, max_chars=6000)

    # Entity extraction
    entities = extract_entities(text, nlp)

    # Prompt building
    prompt = build_prompt(text, entities)

    # LLM call
    summary = call_llm_api(prompt, groq_key=groq_key, openrouter_key=openrouter_key)

    # Output
    print(summary)

# ============================================================
# ENTRY POINT
# ============================================================

if __name__ == "__main__":
    main()
