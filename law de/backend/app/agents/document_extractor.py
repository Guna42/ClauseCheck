import os
from typing import Dict, Optional
import logging

from app.agents.llm_client import complete_chat, create_chat_client

logger = logging.getLogger(__name__)


class DocumentExtractorAgent:
    def __init__(self):
        """Document extractor agent powered by Groq, OpenAI, or OpenRouter."""
        self.client, self.model, self.provider = create_chat_client(
            model_env_var="EXTRACTOR_MODEL_NAME"
        )
        if not self.client or not self.model:
            logger.warning(
                "No LLM API key found for DocumentExtractorAgent. Set GROQ_API_KEY, OPENAI_API_KEY, or OPENROUTER_API_KEY; heuristic extraction will be used."
            )
        else:
            logger.info("Document Extractor Agent initialized with %s (%s)", self.provider, self.model)

    def _heuristic_extract(self, document_text: str) -> Dict[str, Optional[str]]:
        """Fallback extraction when LLM call fails or API key is unavailable."""
        text = (document_text or "").strip()
        lower = text.lower()
        case_type = "Criminal Defense" if any(k in lower for k in ["ipc", "fir", "accused", "prosecution", "bail", "penal"]) else (
            "Contract Dispute" if any(k in lower for k in ["agreement", "contract", "breach", "clause"]) else "Civil Litigation"
        )
        lines = [ln.strip() for ln in text.splitlines() if ln.strip()]
        facts = " ".join(lines[:8])[:1500]
        charges = next((ln for ln in lines if any(k in ln.lower() for k in ["section", "charge", "claim", "offence", "under "])), "")[:400]
        evidence = next((ln for ln in lines if any(k in ln.lower() for k in ["evidence", "exhibit", "witness", "document", "annexure", "memo"])), "")[:400]
        return {
            "case_type": case_type,
            "facts": facts or text[:1000],
            "charges": charges or "Review extracted facts and specify applicable charges/claims.",
            "evidence": evidence,
        }

    async def extract_case_details(self, document_text: str) -> Dict[str, Optional[str]]:
        """Extract case details from document text using AI (with heuristic fallback)."""
        
        try:
            if not self.client or not self.model:
                logger.warning("LLM client unavailable; using heuristic case extraction")
                return self._heuristic_extract(document_text)
            logger.info("Extracting case details from document...")
            trimmed_text = document_text[:12000] if len(document_text) > 12000 else document_text
            
            prompt = f"""You are a legal document analyzer. Extract case details from the following legal document text.

Document Text:
{trimmed_text}

Extract the following information and return it in a structured format:
1. Case Type: The type of case (e.g., Criminal Defense, Civil Litigation, Contract Dispute, etc.)
2. Case Facts: A detailed description of the case facts, circumstances, and events
3. Charges or Claims: The specific charges, claims, or legal issues involved
4. Evidence: Any evidence, documents, or supporting materials mentioned

If any information is not found in the document, use "Not specified" for that field.

Format your response EXACTLY as:
CASE_TYPE: [case type or "Not specified"]
FACTS: [detailed facts or "Not specified"]
CHARGES: [charges/claims or "Not specified"]
EVIDENCE: [evidence or "Not specified"]
"""

            response_text = complete_chat(
                self.client,
                self.model,
                [
                    {"role": "system", "content": "You are an expert legal document analyzer. Extract structured case information accurately."},
                    {"role": "user", "content": prompt},
                ],
                temperature=0.3,
            )
            logger.info("Case details extracted successfully")
            
            # Parse the response
            extracted = {
                "case_type": "Not specified",
                "facts": "Not specified",
                "charges": "Not specified",
                "evidence": "Not specified"
            }
            
            lines = response_text.split('\n')
            current_field = None
            current_value = []
            
            for line in lines:
                line = line.strip()
                if line.startswith("CASE_TYPE:"):
                    if current_field:
                        extracted[current_field] = " ".join(current_value).strip() or "Not specified"
                    current_field = "case_type"
                    current_value = [line.replace("CASE_TYPE:", "").strip()]
                elif line.startswith("FACTS:"):
                    if current_field:
                        extracted[current_field] = " ".join(current_value).strip() or "Not specified"
                    current_field = "facts"
                    current_value = [line.replace("FACTS:", "").strip()]
                elif line.startswith("CHARGES:"):
                    if current_field:
                        extracted[current_field] = " ".join(current_value).strip() or "Not specified"
                    current_field = "charges"
                    current_value = [line.replace("CHARGES:", "").strip()]
                elif line.startswith("EVIDENCE:"):
                    if current_field:
                        extracted[current_field] = " ".join(current_value).strip() or "Not specified"
                    current_field = "evidence"
                    current_value = [line.replace("EVIDENCE:", "").strip()]
                elif current_field and line:
                    current_value.append(line)
            
            # Don't forget the last field
            if current_field:
                extracted[current_field] = " ".join(current_value).strip() or "Not specified"
            
            # Clean up "Not specified" values
            for key in extracted:
                if extracted[key] == "Not specified":
                    extracted[key] = ""
            
            logger.info(f"Extracted case type: {extracted['case_type'][:50]}...")
            return extracted
            
        except Exception as e:
            logger.error(f"Error extracting case details via LLM, falling back to heuristics: {str(e)}", exc_info=True)
            return self._heuristic_extract(document_text)

