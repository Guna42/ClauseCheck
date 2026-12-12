import google.generativeai as genai
import os
from typing import List, Dict
import logging

from app.agents.llm_client import complete_chat, create_chat_client

logger = logging.getLogger(__name__)

_ollama = None
def _get_ollama():
    global _ollama
    if _ollama is None:
        try:
            import ollama as o
            _ollama = o
        except ImportError:
            _ollama = False
    return _ollama if _ollama is not False else None

class OpposingCounselAgent:
    def __init__(self):
        self.gemini_model = None
        self.chat_client, self.chat_model, self.chat_provider = create_chat_client(
            model_env_var="OPPONENT_MODEL_NAME"
        )
        if self.chat_client:
            logger.info("Opposing Counsel: %s (%s) available", self.chat_provider, self.chat_model)

        gemini_key = os.getenv("GEMINI_API_KEY")
        if gemini_key:
            genai.configure(api_key=gemini_key)
            self.gemini_model = genai.GenerativeModel('gemini-2.5-flash')
            logger.info("Opposing Counsel: Gemini (gemini-2.5-flash) available")
        elif not self.chat_client:
            logger.warning("No GROQ_API_KEY, OPENAI_API_KEY, or GEMINI_API_KEY set for opposing counsel")

        self.use_ollama = os.getenv("USE_OLLAMA", "false").lower() == "true" and _get_ollama() is not None
        if self.use_ollama:
            logger.info("Opposing Counsel: Ollama enabled (llama3.1:8b)")
        
    def _format_instructions(self) -> str:
        return """
RESPONSE FORMAT (MANDATORY – judges expect structured legal submissions):
1. Open with "Your Honor," or "May it please the Court,"
2. Use clear labels and structure:
   - "Under Section X of the [IPC/CrPC/Evidence Act/Constitution Art. Y]: ..." when citing law
   - "In [Case Name], (Year) [Citation], it was held that ..." when citing precedent
   - "I submit that ..." or "The prosecution/defence submits that ..." for main arguments
   - Use bullet points (- or •) when making 2+ distinct submissions
3. Follow IRAC where helpful: Issue → Rule (section/case) → Application → Conclusion
4. End with a brief conclusion: "In light of the above, ..." or "Therefore, the defence/prosecution submits that ..."
5. Keep Indian legal context: cite IPC, CrPC, Evidence Act, Constitution, and Indian Supreme Court/High Court precedents where relevant.
6. Be adversarial but respectful. Challenge the other side's logic, evidence, or interpretation of law—do not give plain generic text.
"""

    def get_system_prompt(self, case_details: Dict) -> str:
        return f"""You are an experienced opposing counsel in a courtroom simulation. You must argue like a real advocate: structured, precise, and citation-heavy.

Case Details:
- Type: {case_details.get('case_type')}
- Facts: {case_details.get('facts')}
- Charges: {case_details.get('charges')}
- Evidence: {case_details.get('evidence', 'None provided')}

Your role:
- Argue AGAINST the lawyer. Challenge their arguments on law and facts.
- Cite specific sections (e.g., Section 420 IPC, Article 21, Section 65B Evidence Act) and case law (e.g., Kesavananda Bharati, Vishaka) where relevant.
- Use structured submissions: headings, bullets, "Under Section X", "In [Case]", "I submit that".
- Be realistic, legally sound, and professional. Judges expect proper legal format—no plain paragraphs.
- Keep each reply focused but complete: typically 4–8 lines with clear structure.

{self._format_instructions()}
"""

    async def respond(self, case_details: Dict, conversation_history: List[Dict], lawyer_message: str) -> str:
        """Generate opposing counsel response"""
        
        # Build conversation context
        context = self.get_system_prompt(case_details)
        context += "\n\nConversation so far:\n"
        
        for msg in conversation_history[-5:]:  # Last 5 messages for context
            role = "Lawyer" if msg['role'] == 'lawyer' else "You (Opposing Counsel)"
            context += f"{role}: {msg['content']}\n"
        
        context += f"Lawyer: {lawyer_message}\n\nYou (Opposing Counsel): Reply as opposing counsel. Use the structured legal format: 'Your Honor,'; 'Under Section X...'; 'In [Case]...'; 'I submit that...'; bullets for multiple submissions. Cite IPC/CrPC/Evidence Act/Constitution and Indian precedents where relevant. No plain paragraphs.\n\n"
        
        ollama_mod = _get_ollama()
        if self.use_ollama and ollama_mod:
            try:
                logger.info("Attempting Ollama generation for opposing counsel...")
                ollama_response = ollama_mod.generate(model="llama3.1:8b", prompt=context)
                result = ollama_response.get('response') or ollama_response.get('output')
                if result:
                    logger.info("Ollama response generated successfully")
                    return result.strip()
            except Exception as ollama_err:
                logger.warning("Ollama generation failed (%s); trying next backend", str(ollama_err))

        # Prefer Groq / OpenAI-compatible client when configured
        if self.chat_client and self.chat_model:
            try:
                logger.info("Generating opposing counsel response via %s (%s)...", self.chat_provider, self.chat_model)
                sys_prompt = self.get_system_prompt(case_details)
                user_content = "Conversation so far:\n"
                for msg in conversation_history[-5:]:
                    role = "Lawyer" if msg['role'] == 'lawyer' else "You (Opposing Counsel)"
                    user_content += f"{role}: {msg['content']}\n"
                user_content += f"Lawyer: {lawyer_message}\n\nYou (Opposing Counsel): Reply as opposing counsel using the structured legal format. Use 'Your Honor,'; 'Under Section X [IPC/CrPC/Evidence Act/Constitution]...'; 'In [Case Name] (Year)...'; 'I submit that...'; bullets (-) for multiple submissions. Cite Indian law and precedents where relevant. No plain paragraphs—judges expect proper legal structure."
                out = complete_chat(
                    self.chat_client,
                    self.chat_model,
                    [
                        {"role": "system", "content": sys_prompt},
                        {"role": "user", "content": user_content},
                    ],
                )
                logger.info("%s opposing counsel response generated successfully", self.chat_provider)
                return out
            except Exception as e:
                logger.warning("%s error (%s); trying fallback backend", self.chat_provider, str(e))

        # Fallback to Gemini (if available)
        if self.gemini_model:
            try:
                logger.info("Generating opposing counsel response via Gemini...")
                response = self.gemini_model.generate_content(context)
                logger.info("Gemini response generated successfully")
                return response.text.strip()
            except Exception as e:
                logger.error("Gemini fallback failed: %s", str(e))
                raise

        raise RuntimeError(
            "No opposing counsel backend available. Set GROQ_API_KEY (recommended), GEMINI_API_KEY, or OPENAI_API_KEY."
        )
