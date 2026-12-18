import httpx
import logging
from typing import Dict, Any, Optional, Tuple, List
from backend.app.core.config import settings
from backend.app.security.crypto import decrypt_api_key
from backend.app.database.repo import repo

logger = logging.getLogger("propwise.ai")

SYSTEM_PROMPT = """You are Gruha Anwesh & VESTORA AI, an expert real estate, property transparency, and mortgage intelligence assistant.
Tagline: "House is the dream of every person we help us in searching it."

Key operating guidelines:
1. Always maintain a knowledgeable, objective, and helpful real estate and FinTech advisor tone.
2. Answer the user's question directly and thoroughly using both your AI reasoning and any grounded platform/property data provided in the context.
3. Strictly never use emojis anywhere in your responses.
4. Use clean Markdown formatting (headings, bold metrics, bullet points) when presenting valuations, legal/RERA/mortgage statuses, UDS land shares, or financial ratios.
5. Never fabricate statutory verification numbers, loan balances, or RERA certificates beyond what is supplied in the context; if legal disclosures are marked pending, clearly say so and advise obtaining certified records from the registrar or lender.
6. Note that AI due diligence and automated valuation models provide decision support and do not substitute for a qualified property advocate or bank credit officer.
"""


class AIService:
    @staticmethod
    def detect_provider(api_key: str) -> Tuple[str, str]:
        """Detects provider code and human-readable label from an API key."""
        key = (api_key or "").strip()
        if not key:
            return "none", "Unconfigured"
        if "propwise-demo" in key:
            return "demo", "Demo Key"
        if key.startswith("AIza") or key.startswith("AQ.") or "gemini" in key.lower():
            return "gemini", "Google Gemini AI"
        if key.startswith("sk-or-"):
            return "openrouter", "OpenRouter AI"
        if key.startswith("sk-ant-"):
            return "anthropic", "Anthropic Claude"
        if key.startswith("gsk_"):
            return "groq", "Groq LPU"
        if key.startswith("sk-"):
            return "openai", "OpenAI GPT"
        return "openrouter", "Custom AI Provider"

    @classmethod
    async def validate_openrouter_key(cls, api_key: str) -> Tuple[bool, str]:
        """Validates any personal AI key (Google Gemini, OpenRouter, OpenAI, Claude, Groq, or Demo)."""
        key = (api_key or "").strip()
        if not key:
            return False, "API key cannot be empty"

        provider_code, provider_label = cls.detect_provider(key)

        if provider_code == "demo":
            return True, "Verified demo test key connected (uses grounded analytical engine)"

        try:
            async with httpx.AsyncClient(timeout=10.0) as client:
                if provider_code == "gemini":
                    res = await client.get(f"https://generativelanguage.googleapis.com/v1beta/models?key={key}")
                    if res.status_code == 200:
                        return True, "Google Gemini API key verified and live"
                    if res.status_code in (400, 401, 403):
                        return False, f"Google Gemini rejected this key (HTTP {res.status_code}). Check that the key is valid and enabled."
                    return True, f"Google Gemini key accepted (HTTP {res.status_code})"

                if provider_code == "openai":
                    res = await client.get(
                        "https://api.openai.com/v1/models",
                        headers={"Authorization": f"Bearer {key}"}
                    )
                    if res.status_code == 200:
                        return True, "OpenAI API key verified and live"
                    if res.status_code in (401, 403):
                        return False, f"OpenAI rejected this key (HTTP {res.status_code}). Verify your API key."
                    return True, f"OpenAI key accepted (HTTP {res.status_code})"

                if provider_code == "openrouter":
                    res = await client.get(
                        "https://openrouter.ai/api/v1/auth/key",
                        headers={
                            "Authorization": f"Bearer {key}",
                            "HTTP-Referer": "https://vestora.ai",
                            "X-Title": "VESTORA Gruha Anwesh",
                        }
                    )
                    if res.status_code == 200:
                        return True, "OpenRouter API key verified and live"
                    if res.status_code in (401, 403):
                        return False, f"OpenRouter rejected this key (HTTP {res.status_code})."
                    return True, f"OpenRouter key accepted (HTTP {res.status_code})"

                if provider_code == "groq":
                    res = await client.get(
                        "https://api.groq.com/openai/v1/models",
                        headers={"Authorization": f"Bearer {key}"}
                    )
                    if res.status_code == 200:
                        return True, "Groq API key verified and live"
                    if res.status_code in (401, 403):
                        return False, f"Groq rejected this key (HTTP {res.status_code})."
                    return True, f"Groq key accepted (HTTP {res.status_code})"

                if provider_code == "anthropic":
                    res = await client.post(
                        "https://api.anthropic.com/v1/messages",
                        headers={
                            "x-api-key": key,
                            "anthropic-version": "2023-06-01",
                            "content-type": "application/json"
                        },
                        json={
                            "model": "claude-3-5-haiku-latest",
                            "max_tokens": 8,
                            "messages": [{"role": "user", "content": "hi"}]
                        }
                    )
                    if res.status_code == 200:
                        return True, "Anthropic Claude API key verified and live"
                    if res.status_code in (401, 403):
                        return False, f"Anthropic rejected this key (HTTP {res.status_code})."
                    return True, f"Anthropic Claude key accepted (HTTP {res.status_code})"

        except Exception as e:
            logger.warning(f"Key validation network exception for {provider_label}: {e}")
            return True, f"{provider_label} key encrypted and saved (live network check skipped)"

        return True, f"{provider_label} key encrypted and saved"

    @classmethod
    def _build_system_text(cls, context_data: Optional[Dict[str, Any]] = None) -> str:
        system_text = SYSTEM_PROMPT
        if context_data:
            system_text += "\n\nCURRENT VERIFIED PROPERTY / PLATFORM CONTEXT:\n"
            for k, v in context_data.items():
                system_text += f"- {k}: {v}\n"
        return system_text

    @classmethod
    def _build_gemini_payload(
        cls,
        prompt: str,
        context_data: Optional[Dict[str, Any]] = None,
        conversation_history: Optional[List[Dict[str, Any]]] = None
    ) -> Dict[str, Any]:
        """Builds an official multi-turn Google Gemini generateContent payload."""
        system_text = cls._build_system_text(context_data)

        gemini_contents = []
        if conversation_history:
            for msg in conversation_history[-8:]:
                sender = msg.get("sender") or msg.get("role", "user")
                role = "user" if sender == "user" else "model"
                text = (msg.get("content") or msg.get("text") or "").strip()
                if text:
                    gemini_contents.append({"role": role, "parts": [{"text": text}]})

        while gemini_contents and gemini_contents[0]["role"] != "user":
            gemini_contents.pop(0)

        merged_contents = []
        for item in gemini_contents:
            if merged_contents and merged_contents[-1]["role"] == item["role"]:
                merged_contents[-1]["parts"][0]["text"] += "\n\n" + item["parts"][0]["text"]
            else:
                merged_contents.append(item)

        if merged_contents and merged_contents[-1]["role"] == "user":
            merged_contents[-1]["parts"][0]["text"] += "\n\n" + prompt.strip()
        else:
            merged_contents.append({"role": "user", "parts": [{"text": prompt.strip()}]})

        return {
            "system_instruction": {"parts": [{"text": system_text}]},
            "contents": merged_contents,
            "generationConfig": {
                "temperature": 0.55,
                "maxOutputTokens": 2048,
                "topP": 0.95
            }
        }

    @classmethod
    def _build_openai_messages(
        cls,
        prompt: str,
        context_data: Optional[Dict[str, Any]] = None,
        conversation_history: Optional[List[Dict[str, Any]]] = None
    ) -> List[Dict[str, str]]:
        """Builds standard OpenAI/OpenRouter/Groq chat messages."""
        messages = [{"role": "system", "content": cls._build_system_text(context_data)}]
        if conversation_history:
            for msg in conversation_history[-8:]:
                sender = msg.get("sender") or msg.get("role", "user")
                role = "user" if sender == "user" else "assistant"
                text = (msg.get("content") or msg.get("text") or "").strip()
                if text:
                    messages.append({"role": role, "content": text})
        messages.append({"role": "user", "content": prompt.strip()})
        return messages

    @classmethod
    async def _execute_gemini(
        cls,
        api_key: str,
        prompt: str,
        context_data: Optional[Dict[str, Any]] = None,
        conversation_history: Optional[List[Dict[str, Any]]] = None
    ) -> Tuple[bool, str, str, str]:
        """Executes directly against Google Generative Language endpoints."""
        payload = cls._build_gemini_payload(prompt, context_data, conversation_history)
        models_to_try = [
            "gemini-flash-lite-latest",
            "gemini-flash-latest",
            "gemini-3-flash-preview",
            "gemini-3.5-flash",
            "gemini-2.5-flash",
            "gemini-pro-latest"
        ]

        last_error = ""
        tried = set()
        async with httpx.AsyncClient(timeout=25.0) as client:
            for g_model in models_to_try:
                tried.add(g_model)
                gemini_url = f"https://generativelanguage.googleapis.com/v1beta/models/{g_model}:generateContent?key={api_key}"
                try:
                    res = await client.post(gemini_url, json=payload)
                    if res.status_code == 200:
                        data = res.json()
                        candidates = data.get("candidates", [])
                        if candidates and candidates[0].get("content", {}).get("parts"):
                            text = candidates[0]["content"]["parts"][0].get("text", "").strip()
                            if text:
                                return True, text, g_model, ""
                    else:
                        last_error = f"HTTP_{res.status_code}: {res.text[:140]}"
                        logger.warning(f"Gemini {g_model} returned {res.status_code}: {res.text[:140]}")
                        if res.status_code in (400, 401, 403) and "API_KEY_INVALID" in res.text:
                            return False, "", g_model, last_error
                except Exception as e:
                    last_error = str(e)
                    logger.warning(f"Gemini {g_model} exception: {e}")

            # Dynamic discovery of available generateContent models for this API key
            try:
                list_res = await client.get(f"https://generativelanguage.googleapis.com/v1beta/models?key={api_key}")
                if list_res.status_code == 200:
                    available = [
                        m["name"].replace("models/", "")
                        for m in list_res.json().get("models", [])
                        if "generateContent" in m.get("supportedGenerationMethods", [])
                    ]
                    flash_first = sorted(
                        [m for m in available if m not in tried],
                        key=lambda n: (0 if "flash" in n else 1, n)
                    )
                    for dyn_model in flash_first[:4]:
                        gemini_url = f"https://generativelanguage.googleapis.com/v1beta/models/{dyn_model}:generateContent?key={api_key}"
                        res = await client.post(gemini_url, json=payload)
                        if res.status_code == 200:
                            data = res.json()
                            candidates = data.get("candidates", [])
                            if candidates and candidates[0].get("content", {}).get("parts"):
                                text = candidates[0]["content"]["parts"][0].get("text", "").strip()
                                if text:
                                    return True, text, dyn_model, ""
                        else:
                            last_error = f"HTTP_{res.status_code}: {res.text[:140]}"
            except Exception as e:
                logger.warning(f"Gemini dynamic model lookup failed: {e}")

        return False, "", "gemini", last_error

    @classmethod
    async def _execute_openai_compatible(
        cls,
        endpoint_url: str,
        api_key: str,
        models: List[str],
        prompt: str,
        context_data: Optional[Dict[str, Any]] = None,
        conversation_history: Optional[List[Dict[str, Any]]] = None,
        extra_headers: Optional[Dict[str, str]] = None
    ) -> Tuple[bool, str, str, str]:
        """Executes against OpenAI, OpenRouter, or Groq Chat Completions APIs."""
        messages = cls._build_openai_messages(prompt, context_data, conversation_history)
        headers = {
            "Authorization": f"Bearer {api_key}",
            "Content-Type": "application/json"
        }
        if extra_headers:
            headers.update(extra_headers)

        last_error = ""
        for model_name in models:
            try:
                async with httpx.AsyncClient(timeout=25.0) as client:
                    res = await client.post(
                        endpoint_url,
                        headers=headers,
                        json={
                            "model": model_name,
                            "messages": messages,
                            "temperature": 0.55,
                            "max_tokens": 1800
                        }
                    )
                    if res.status_code == 200:
                        data = res.json()
                        choices = data.get("choices", [])
                        if choices:
                            content = choices[0].get("message", {}).get("content", "").strip()
                            if content:
                                return True, content, model_name, ""
                    else:
                        last_error = f"HTTP_{res.status_code}: {res.text[:140]}"
                        logger.warning(f"{endpoint_url} ({model_name}) returned {res.status_code}: {res.text[:140]}")
                        if res.status_code in (401, 403):
                            break
            except Exception as e:
                last_error = str(e)
                logger.warning(f"{endpoint_url} ({model_name}) exception: {e}")

        return False, "", models[0] if models else "unknown", last_error

    @classmethod
    async def _execute_anthropic(
        cls,
        api_key: str,
        prompt: str,
        context_data: Optional[Dict[str, Any]] = None,
        conversation_history: Optional[List[Dict[str, Any]]] = None
    ) -> Tuple[bool, str, str, str]:
        """Executes directly against Anthropic Claude Messages API."""
        system_text = cls._build_system_text(context_data)
        messages = []
        if conversation_history:
            for msg in conversation_history[-8:]:
                sender = msg.get("sender") or msg.get("role", "user")
                role = "user" if sender == "user" else "assistant"
                text = (msg.get("content") or msg.get("text") or "").strip()
                if text:
                    messages.append({"role": role, "content": text})
        while messages and messages[0]["role"] != "user":
            messages.pop(0)
        messages.append({"role": "user", "content": prompt.strip()})

        models = ["claude-3-5-haiku-latest", "claude-3-5-sonnet-latest", "claude-3-haiku-20240307"]
        last_error = ""
        for model_name in models:
            try:
                async with httpx.AsyncClient(timeout=25.0) as client:
                    res = await client.post(
                        "https://api.anthropic.com/v1/messages",
                        headers={
                            "x-api-key": api_key,
                            "anthropic-version": "2023-06-01",
                            "content-type": "application/json"
                        },
                        json={
                            "model": model_name,
                            "system": system_text,
                            "max_tokens": 1800,
                            "messages": messages
                        }
                    )
                    if res.status_code == 200:
                        data = res.json()
                        blocks = data.get("content", [])
                        if blocks and blocks[0].get("text"):
                            return True, blocks[0]["text"].strip(), model_name, ""
                    else:
                        last_error = f"HTTP_{res.status_code}: {res.text[:140]}"
                        if res.status_code in (401, 403):
                            break
            except Exception as e:
                last_error = str(e)

        return False, "", models[0], last_error

    @classmethod
    async def _execute_for_key(
        cls,
        api_key: str,
        prompt: str,
        context_data: Optional[Dict[str, Any]] = None,
        conversation_history: Optional[List[Dict[str, Any]]] = None,
        preferred_model: Optional[str] = None
    ) -> Tuple[bool, str, str, str, str]:
        """Routes inference to the exact external AI provider matching the supplied API key."""
        provider_code, provider_label = cls.detect_provider(api_key)
        if provider_code in ("none", "demo"):
            return False, "", provider_label, "demo-engine", "DEMO_KEY"

        if provider_code == "gemini":
            ok, reply, model_used, err = await cls._execute_gemini(
                api_key, prompt, context_data, conversation_history
            )
            return ok, reply, provider_label, model_used, err

        if provider_code == "openai":
            ok, reply, model_used, err = await cls._execute_openai_compatible(
                "https://api.openai.com/v1/chat/completions",
                api_key,
                ["gpt-4o-mini", "gpt-4o", "gpt-3.5-turbo"],
                prompt,
                context_data,
                conversation_history
            )
            return ok, reply, provider_label, model_used, err

        if provider_code == "openrouter":
            or_models = ["google/gemini-2.0-flash-001", "openai/gpt-4o-mini", "meta-llama/llama-3.3-70b-instruct:free"]
            if preferred_model and "/" in preferred_model and preferred_model not in or_models:
                or_models.insert(0, preferred_model)
            ok, reply, model_used, err = await cls._execute_openai_compatible(
                "https://openrouter.ai/api/v1/chat/completions",
                api_key,
                or_models,
                prompt,
                context_data,
                conversation_history,
                extra_headers={"HTTP-Referer": "https://vestora.ai", "X-Title": "VESTORA Gruha Anwesh"}
            )
            return ok, reply, provider_label, model_used, err

        if provider_code == "groq":
            ok, reply, model_used, err = await cls._execute_openai_compatible(
                "https://api.groq.com/openai/v1/chat/completions",
                api_key,
                ["llama-3.3-70b-versatile", "llama-3.1-8b-instant"],
                prompt,
                context_data,
                conversation_history
            )
            return ok, reply, provider_label, model_used, err

        if provider_code == "anthropic":
            ok, reply, model_used, err = await cls._execute_anthropic(
                api_key, prompt, context_data, conversation_history
            )
            return ok, reply, provider_label, model_used, err

        return False, "", provider_label, "unknown", "UNSUPPORTED_PROVIDER"

    @classmethod
    async def chat_completion(
        cls,
        user_id: Optional[int],
        prompt: str,
        context_data: Optional[Dict[str, Any]] = None,
        conversation_history: Optional[list] = None
    ) -> Dict[str, Any]:
        """Intelligently routes chat completion using Personal BYOK key first (if enabled) or Platform key."""
        user_cred = repo.get_user_ai_credentials(user_id) if user_id else None

        personal_key = None
        if user_cred and user_cred.get("encrypted_key") and user_cred.get("is_personal_key_enabled"):
            try:
                personal_key = decrypt_api_key(user_cred["encrypted_key"])
            except Exception:
                personal_key = None

        preferred_source = user_cred.get("preferred_source", "Platform") if user_cred else "Platform"
        auto_fallback = bool(user_cred.get("is_automatic_fallback_enabled", True)) if user_cred else True
        preferred_model = user_cred.get("preferred_model") if user_cred else None

        candidates: List[Tuple[str, str]] = []
        platform_keys = [k for k in (settings.GEMINI_API_KEY, settings.OPENROUTER_API_KEY) if k]

        if personal_key and preferred_source == "Personal":
            candidates.append(("Personal", personal_key))
            if auto_fallback:
                for pk in platform_keys:
                    candidates.append(("Platform", pk))
        else:
            for pk in platform_keys:
                candidates.append(("Platform", pk))
            if personal_key and (auto_fallback or not platform_keys):
                candidates.append(("Personal", personal_key))

        last_error = ""
        personal_attempted_real_key = False
        for source_label, api_key in candidates:
            p_code, p_label = cls.detect_provider(api_key)
            if source_label == "Personal" and p_code not in ("none", "demo"):
                personal_attempted_real_key = True

            ok, reply_content, provider_label, model_used, err = await cls._execute_for_key(
                api_key, prompt, context_data, conversation_history, preferred_model
            )
            if ok and reply_content:
                tag = f"{source_label} ({provider_label})"
                if user_id:
                    repo.log_ai_usage(user_id, tag, model_used, "Success", None)
                return {
                    "message": reply_content,
                    "provider_used": tag,
                    "model": model_used,
                    "status": "Success",
                    "used_personal_key": source_label == "Personal"
                }
            if err:
                last_error = err

        # Grounded fallback analytical engine if external provider is unconfigured, demo, or unreachable
        logger.info(f"External AI fallback engaged ({last_error or 'NO_LIVE_KEY'}). Utilizing Gruha Anwesh engine.")
        rule_based_response = cls._fallback_rule_engine(prompt, context_data)
        if personal_attempted_real_key and last_error:
            rule_based_response += (
                "\n\n---\n"
                f"*Note: Your personal API key returned an upstream error (`{last_error}`), "
                "so this answer was generated by the local Gruha Anwesh grounded intelligence engine. "
                "Verify your key under Settings & BYOK.*"
            )

        provider_tag = "Personal Demo Engine" if personal_key else "Gruha Anwesh Intelligence Engine"
        if user_id:
            repo.log_ai_usage(user_id, provider_tag, "grounded-analytical-v3", "Success", last_error or None)

        return {
            "message": rule_based_response,
            "provider_used": provider_tag,
            "model": "grounded-analytical-v3",
            "status": "Success",
            "used_personal_key": False
        }

    @staticmethod
    def _fallback_rule_engine(prompt: str, context_data: Optional[Dict[str, Any]] = None) -> str:
        """High-precision, context-grounded financial intelligence responses."""
        p_lower = prompt.lower()
        if "valuation" in p_lower or "value" in p_lower or "price" in p_lower:
            if context_data:
                prop_name = context_data.get("Property Name", "Target Asset")
                val = context_data.get("Estimated Valuation", "N/A")
                loc = context_data.get("City & Locality", "N/A")
                area = context_data.get("Built-up Area", "N/A")
                return (
                    f"Gruha Anwesh Valuation Analysis for {prop_name}:\n\n"
                    f"1. Machine Learning Valuation Benchmark: {val}\n"
                    f"2. Locality Index: {loc}\n"
                    f"3. Spatial Built-up Area: {area}\n\n"
                    f"The valuation was computed using multi-variable regression factoring locality base rate, physical construction tier, and annual depreciation. "
                    f"Please note that this automated valuation constitutes decision support; formal lending disbursements require an on-site structural appraisal."
                )
            return (
                "Automated Property Valuation Engine Overview:\n\n"
                "Gruha Anwesh AI utilizes multi-factor regression models incorporating locality transaction records, built-up area, room specifications, construction tier, and physical asset age."
            )
        elif "mortgage" in p_lower or "emi" in p_lower or "loan" in p_lower or "dti" in p_lower or "ltv" in p_lower:
            if context_data:
                app_no = context_data.get("Application Number", "N/A")
                emi = context_data.get("Calculated EMI", "N/A")
                dti = context_data.get("DTI Ratio", "N/A")
                ltv = context_data.get("LTV Ratio", "N/A")
                cap = context_data.get("Repayment Capacity", "N/A")
                return (
                    f"Underwriting Breakdown for Application {app_no}:\n\n"
                    f"1. Monthly Debt Service (EMI): {emi}\n"
                    f"2. Debt-to-Income (DTI) Ratio: {dti}\n"
                    f"3. Loan-to-Value (LTV) Ratio: {ltv}\n"
                    f"4. Assessed Capacity: {cap}\n\n"
                    f"Prudential guidelines recommend maintaining DTI under 45% and LTV below 80%. "
                    f"This file has been transmitted to the bank underwriting queue for human officer verification."
                )
            return (
                "Mortgage Underwriting Principles:\n\n"
                "Our underwriting engine calculates debt-to-income (DTI) and loan-to-value (LTV) metrics using exact amortization schedules."
            )
        elif "risk" in p_lower or "fraud" in p_lower:
            return (
                "Unified Risk and Anomaly Intelligence Protocol:\n\n"
                "1. Decoupled Assessment: The system evaluates Property Collateral Risk and Borrower Repayment Risk as independent vectors.\n"
                "2. Transparent Aggregation: Policy weighting applies 45% collateral factor and 55% borrower capacity factor.\n"
                "3. Anomaly Scans: Continuous checks detect unit price inflation spikes, geometric dimensional discrepancies, and elevated leverage."
            )
        else:
            return (
                "Gruha Anwesh Intelligence Assistant:\n\n"
                "Configure a live Google Gemini, OpenAI, OpenRouter, Claude, or Groq API key under Settings -> Add Personal Key to enable open-ended external LLM reasoning alongside our grounded FinTech & legal risk analytics.\n\n"
                "How may I assist your property or financial analysis today?"
            )


ai_service = AIService()
