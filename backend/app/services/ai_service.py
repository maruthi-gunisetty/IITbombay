import httpx
import logging
from typing import Dict, Any, Optional, Tuple, List
from backend.app.core.config import settings
from backend.app.security.crypto import decrypt_api_key
from backend.app.database.repo import repo
from backend.app.services.transparency_service import transparency_service

logger = logging.getLogger("propwise.ai")

SYSTEM_PROMPT = """You are Gruha Anwesh & VESTORA House Intelligence AI, the dedicated real estate assistant for this website.
Tagline: "House is the dream of every person we help us in searching it."

STRICT DOMAIN RULES:
1. ONLY discuss topics directly related to this website's houses and real estate services:
   - Buying houses, flats, villas, independent houses, and residential plots listed on this website
   - Selling or estimating the valuation of a house on this platform
   - House mortgages, home loans (EMI, LTV, DTI), RERA status, and bank encumbrance/charge verification
   - Underlying land cost right now and approximate 10-year projected future value of a selected house
2. GREETING BEHAVIOR: When the user says "hi", "hello", "hey", or greets you, respond warmly as our House & Property AI and immediately ask how you can help them with our website's houses — specifically offering help with:
   - **Buying a House** (exploring our listed properties & comparing options)
   - **Selling / Valuing a House** (checking fair market value & registering a listing)
   - **House Mortgages & Home Loans** (EMI, LTV/DTI, and checking existing bank charges/CERSAI mortgages)
   - **Selecting a House for Current Land Cost & 10-Year Projected Value** (mention 3-4 sample houses from the website context they can pick)
3. SELECTED HOUSE BEHAVIOR: Whenever a house is selected in context (or mentioned by name), clearly highlight its **Estimated Value Now**, **Current Land Cost Now** (total & per sq.ft/sq.yd), **Approximate Value After 10 Years** (provisional projection based on locality CAGR), and its **Mortgage & RERA status**. Always note that 10-year projections are provisional estimates rather than guaranteed returns.
4. OFF-TOPIC REDIRECTION: If the user asks about anything unrelated to houses, property buying/selling, land pricing, or house mortgages (such as coding, general trivia, sports, cooking, entertainment), politely refuse and explain that you only assist with this website's houses, buying/selling, mortgages, land valuation, and 10-year appreciation insights.
5. Strictly never use emojis anywhere in your responses. Use clean Markdown formatting (headings, bold metrics, bullet points).
6. Never fabricate RERA registration numbers or bank loan closure timelines beyond what is supplied in the context.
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
    def format_inr(amount: float) -> str:
        """Formats INR values cleanly in Crores or Lakhs."""
        val = float(amount or 0)
        if val >= 10000000:
            return f"INR {val / 10000000:,.2f} Cr (INR {val:,.0f})"
        if val >= 100000:
            return f"INR {val / 100000:,.2f} Lakhs (INR {val:,.0f})"
        return f"INR {val:,.0f}"

    @classmethod
    def compute_land_and_10yr_projection(
        cls,
        prop: Dict[str, Any],
        transparency: Optional[Dict[str, Any]] = None
    ) -> Dict[str, Any]:
        """Computes current land cost and provisional 10-year projected value for any property."""
        est_val = float(prop.get("estimated_value") or 0.0)
        built_area = float(prop.get("built_up_area_sqft") or 0.0)
        land_area = float(prop.get("land_area_sqft") or 0.0)
        ptype = str(prop.get("property_type") or "Residential").lower()
        city_loc = f"{prop.get('city', '')} {prop.get('locality', '')}".lower()

        uds_sqft = 0.0
        if transparency and transparency.get("uds_details"):
            uds_sqft = float(transparency["uds_details"].get("uds_sqft") or 0.0)

        # Determine current underlying land value & effective land area
        if "plot" in ptype or built_area <= 0:
            effective_land_sqft = max(land_area, 1.0)
            current_land_value = est_val
            land_share_pct = 100.0
            land_basis = "100% direct demarcated plot land parcel"
        elif any(k in ptype for k in ("penthouse", "apartment", "flat", "commercial")):
            # Apartment / Penthouse / Commercial -> Undivided Share of Land (UDS)
            effective_land_sqft = uds_sqft if uds_sqft > 0 else max(round(built_area * 0.35, 1), 1.0)
            land_share_pct = 42.0 if "mumbai" in city_loc or "gurugram" in city_loc else 36.0
            current_land_value = est_val * (land_share_pct / 100.0)
            land_basis = f"Undivided Share of Land (UDS approx. {effective_land_sqft:,.1f} sq.ft)"
        elif any(k in ptype for k in ("villa", "independent", "historic")) or ptype == "house":
            effective_land_sqft = land_area if land_area > 0 else max(built_area * 1.15, 1.0)
            # Estimate depreciated construction value vs land parcel value
            construction_rate = 3400.0 if "villa" in ptype else 2600.0
            est_structure_cost = built_area * construction_rate
            raw_land_val = max(est_val * 0.55, est_val - est_structure_cost)
            current_land_value = min(est_val * 0.84, raw_land_val)
            land_share_pct = round((current_land_value / max(est_val, 1.0)) * 100.0, 1)
            land_basis = f"Individual plot land ({effective_land_sqft:,.0f} sq.ft) excluding built structure replacement cost"
        else:
            effective_land_sqft = uds_sqft if uds_sqft > 0 else max(round(built_area * 0.35, 1), 1.0)
            land_share_pct = 40.0
            current_land_value = est_val * (land_share_pct / 100.0)
            land_basis = f"Undivided Share of Land (approx. {effective_land_sqft:,.1f} sq.ft)"

        land_rate_sqft = round(current_land_value / max(effective_land_sqft, 1.0), 2)
        land_rate_sqyd = round(land_rate_sqft * 9.0, 2)

        # Locality CAGR benchmarks aligned with market analytics
        if "hyderabad" in city_loc or "amaravati" in city_loc or "velagapudi" in city_loc:
            blended_cagr = 0.102
            land_cagr = 0.115
        elif "bengaluru" in city_loc or "visakhapatnam" in city_loc or "yadiki" in city_loc:
            blended_cagr = 0.095
            land_cagr = 0.108
        elif "mumbai" in city_loc or "gurugram" in city_loc:
            blended_cagr = 0.084
            land_cagr = 0.094
        else:
            blended_cagr = 0.085
            land_cagr = 0.096

        projected_10yr_total = est_val * ((1.0 + blended_cagr) ** 10)
        projected_10yr_land = current_land_value * ((1.0 + land_cagr) ** 10)
        gain_total = projected_10yr_total - est_val
        gain_pct = ((projected_10yr_total / max(est_val, 1.0)) - 1.0) * 100.0

        return {
            "property_name": prop.get("name", "Selected Property"),
            "current_total_value": round(est_val, 2),
            "current_total_formatted": cls.format_inr(est_val),
            "effective_land_sqft": round(effective_land_sqft, 2),
            "current_land_value": round(current_land_value, 2),
            "current_land_formatted": cls.format_inr(current_land_value),
            "land_share_pct": land_share_pct,
            "land_rate_sqft": land_rate_sqft,
            "land_rate_sqyd": land_rate_sqyd,
            "land_basis": land_basis,
            "blended_cagr_pct": round(blended_cagr * 100, 1),
            "land_cagr_pct": round(land_cagr * 100, 1),
            "projected_10yr_total": round(projected_10yr_total, 2),
            "projected_10yr_total_formatted": cls.format_inr(projected_10yr_total),
            "projected_10yr_land": round(projected_10yr_land, 2),
            "projected_10yr_land_formatted": cls.format_inr(projected_10yr_land),
            "projected_10yr_gain_formatted": cls.format_inr(gain_total),
            "projected_10yr_gain_pct": round(gain_pct, 1),
            "methodology_note": (
                "Provisional 10-year forecast derived from historical regional CAGR benchmarks. "
                "Actual future market realization depends on infrastructure completion, interest rates, and local zoning."
            )
        }

    @classmethod
    def build_catalog_summary(cls, all_props: List[Dict[str, Any]], limit: int = 8) -> str:
        """Creates a clean summary of houses currently available on the website."""
        lines = []
        for p in (all_props or [])[:limit]:
            price_str = cls.format_inr(p.get("estimated_value") or 0)
            lines.append(
                f"- [ID #{p.get('id')}] **{p.get('name')}** ({p.get('property_type')}, {p.get('locality')}, {p.get('city')}) — {price_str}"
            )
        return "\n".join(lines)

    @staticmethod
    def match_property_from_message(message: str, all_props: List[Dict[str, Any]]) -> Optional[Dict[str, Any]]:
        """Matches a house from the catalog when mentioned by name, locality, or ID in user chat."""
        msg_l = (message or "").lower()
        for p in (all_props or []):
            name_l = str(p.get("name") or "").lower()
            loc_l = str(p.get("locality") or "").lower()
            tokens = [t for t in name_l.split() if len(t) >= 4 and t not in {"house", "villa", "luxury", "prime", "estate", "homes", "plot", "floor", "golf", "executive"}]
            if name_l and name_l in msg_l:
                return p
            if loc_l and len(loc_l) >= 5 and loc_l in msg_l:
                return p
            if any(tok in msg_l for tok in tokens):
                return p
        return None

    @classmethod
    def build_property_ai_context(
        cls,
        prop: Optional[Dict[str, Any]],
        all_props: Optional[List[Dict[str, Any]]] = None
    ) -> Dict[str, Any]:
        """Builds a complete house context dictionary with land cost now and 10-year projected value."""
        context_data: Dict[str, Any] = {}
        if all_props:
            context_data["Available Houses on Website"] = cls.build_catalog_summary(all_props)

        if not prop:
            return context_data

        prop_id = int(prop["id"])
        transparency = transparency_service.get_or_generate_transparency(prop_id)
        proj = cls.compute_land_and_10yr_projection(prop, transparency)

        uds_info = transparency.get("uds_details", {})
        rera_info = transparency.get("rera_details", {})
        mortgage_info = transparency.get("mortgage_details", {})
        risk_info = transparency.get("risk_report", {})

        context_data.update({
            "Property ID": prop_id,
            "Property Name": prop.get("name"),
            "City & Locality": f"{prop.get('locality', '')}, {prop.get('city', '')}",
            "Property Type": prop.get("property_type"),
            "Property Classification": transparency.get("property_classification"),
            "Estimated Valuation": proj["current_total_formatted"],
            "Built-up Area": f"{prop.get('built_up_area_sqft', 0):,.0f} sq.ft",
            "Carpet Area": f"{transparency.get('carpet_area_sqft', 0):,.0f} sq.ft ({transparency.get('carpet_area_sqm', 0)} sq.m)",
            "Super Built-up Area": f"{transparency.get('super_built_up_area_sqft', 0):,.0f} sq.ft",
            "Bedrooms / Bathrooms": f"{prop.get('bedrooms', 0)} BHK, {prop.get('bathrooms', 0)} Baths",
            "Current Land Cost Now": proj["current_land_formatted"],
            "Current Land Rate": f"INR {proj['land_rate_sqft']:,.0f}/sq.ft (INR {proj['land_rate_sqyd']:,.0f}/sq.yd)",
            "Land Share Percentage": f"{proj['land_share_pct']}% of current total value",
            "Land Valuation Basis": proj["land_basis"],
            "Approx. Total Value After 10 Years": f"{proj['projected_10yr_total_formatted']} (+{proj['projected_10yr_gain_pct']}%)",
            "Approx. Land Value After 10 Years": proj["projected_10yr_land_formatted"],
            "Projected Growth Rate (CAGR)": f"{proj['blended_cagr_pct']}% p.a. overall / {proj['land_cagr_pct']}% p.a. land",
            "Projection Methodology Note": proj["methodology_note"],
            "UDS Land Ownership": f"{uds_info.get('uds_sqft', 0):,.2f} sq.ft ({uds_info.get('uds_sqyards', 0):,.2f} sq.yd)",
            "RERA Status": f"{rera_info.get('registration_status')} (Reg: {rera_info.get('registration_number')})",
            "Mortgage & Encumbrance Status": f"{mortgage_info.get('mortgage_status')} (Lender: {mortgage_info.get('lending_bank_name', 'None')})",
            "Buyer Protection Risk Classification": f"{risk_info.get('overall_risk_classification')} ({risk_info.get('overall_score', 0)}/100)"
        })
        return context_data

    @classmethod
    def _fallback_rule_engine(cls, prompt: str, context_data: Optional[Dict[str, Any]] = None) -> str:
        """House-focused intelligent fallback responses covering greetings, buying, selling, mortgages, land cost & 10-year forecasts."""
        p_lower = (prompt or "").strip().lower()
        ctx = context_data or {}

        has_selected_house = bool(ctx.get("Property Name"))
        catalog_summary = ctx.get("Available Houses on Website", "")

        # 1. Greetings ("hi", "hello", "hey", etc.)
        greeting_words = {"hi", "hello", "hey", "hii", "hiii", "namaste", "good morning", "good afternoon", "good evening", "start"}
        cleaned_words = set(p_lower.replace("!", "").replace(".", "").replace(",", "").split())
        if p_lower in greeting_words or (len(cleaned_words) <= 3 and bool(cleaned_words & greeting_words)):
            house_intro = ""
            if has_selected_house:
                house_intro = (
                    f"\nYou currently have **{ctx.get('Property Name')}** selected "
                    f"(Current Value: **{ctx.get('Estimated Valuation')}** | Current Land Cost: **{ctx.get('Current Land Cost Now')}**).\n"
                )
            elif catalog_summary:
                house_intro = f"\n**Houses Available on Our Website Right Now:**\n{catalog_summary}\n"

            return (
                "Welcome to **Gruha Anwesh & VESTORA House AI** — *House is the dream of every person we help us in searching it.*\n\n"
                "I specialize strictly in our website's houses and property services. How can I assist you today?\n\n"
                "1. **Buy a House:** Compare verified apartments, villas, independent houses, and residential plots on our platform.\n"
                "2. **Sell / Value a House:** Get an AI valuation for your property and register it for sale.\n"
                "3. **Know About House Mortgages:** Check EMI, Loan-to-Value (LTV), Debt-to-Income (DTI), or inspect active bank charges on any house.\n"
                "4. **Check Land Cost Now & Approx. 10-Year Value:** Select any house above (or name one here) and I will calculate its current land value and provisional 10-year future projection.\n"
                f"{house_intro}\n"
                "Select a house from the **Select House** menu or ask a question about buying, selling, land pricing, or house mortgages."
            )

        # 2. Selected House Analysis / Land Cost Now / 10-Year Value Projection
        land_or_future_keywords = ("land", "10 year", "10-year", "10yr", "ten year", "future", "after 10", "appreciation", "worth", "cost", "value", "price", "valuation", "analyze", "projection", "forecast")
        if any(k in p_lower for k in land_or_future_keywords):
            if has_selected_house:
                prop_name = ctx.get("Property Name", "Selected House")
                loc = ctx.get("City & Locality", "N/A")
                ptype = ctx.get("Property Classification", ctx.get("Property Type", "Residential"))
                est_val = ctx.get("Estimated Valuation", "N/A")
                land_now = ctx.get("Current Land Cost Now", "N/A")
                land_rate = ctx.get("Current Land Rate", "N/A")
                land_basis = ctx.get("Land Valuation Basis", "Estimated parcel / UDS share")
                val_10yr = ctx.get("Approx. Total Value After 10 Years", "N/A")
                land_10yr = ctx.get("Approx. Land Value After 10 Years", "N/A")
                cagr_note = ctx.get("Projected Growth Rate (CAGR)", "8.5% - 10.5% p.a.")
                mortgage_st = ctx.get("Mortgage & Encumbrance Status", "Check Mortgage & EC tab for full details")
                rera_st = ctx.get("RERA Status", "Check RERA & Legal tab")

                return (
                    f"**House Valuation, Current Land Cost & 10-Year Projection — {prop_name}**\n"
                    f"*Location: {loc} | Type: {ptype}*\n\n"
                    f"- **Total House Price Now:** **{est_val}**\n"
                    f"- **Current Underlying Land Cost Now:** **{land_now}** ({land_rate})\n"
                    f"  - *Basis:* {land_basis}\n"
                    f"- **Approx. Total Value After 10 Years (Provisional):** **{val_10yr}**\n"
                    f"- **Approx. Land Value After 10 Years (Provisional):** **{land_10yr}**\n"
                    f"- **Regional Growth Benchmark Used:** {cagr_note}\n"
                    f"- **Mortgage & Legal Check:** {mortgage_st} | {rera_st}\n\n"
                    "*Advisory Note: The 10-year projection is an approximate forecast based on regional historical appreciation rates, not a guaranteed return. "
                    "Actual resale value depends on local infrastructure, interest rates, and physical upkeep.*"
                )
            elif catalog_summary:
                return (
                    "Please select a specific house from the **Select House** dropdown above (or mention its name) so I can calculate its exact **current land cost** and **approximate 10-year projected value**.\n\n"
                    f"**Available Houses on Our Website:**\n{catalog_summary}"
                )

        # 3. Mortgage / Home Loan / Bank Charge Inquiries
        mortgage_keywords = ("mortgage", "emi", "loan", "dti", "ltv", "bank", "encumbrance", "cersai", "interest")
        if any(k in p_lower for k in mortgage_keywords):
            if has_selected_house:
                prop_name = ctx.get("Property Name", "Selected House")
                est_val = ctx.get("Estimated Valuation", "N/A")
                mortgage_st = ctx.get("Mortgage & Encumbrance Status", "Verification Pending")
                return (
                    f"**House Mortgage & Loan Guide — {prop_name}**\n\n"
                    f"- **Current Property Value:** {est_val}\n"
                    f"- **Recorded Mortgage / Bank Charge Status:** {mortgage_st}\n"
                    "- **Standard Bank Financing (LTV):** Most housing finance institutions fund up to **75%–80%** of verified property value, requiring a **20%–25%** down payment.\n"
                    "- **Safe DTI Threshold:** Keep total monthly EMIs under **40%–45%** of net monthly household income.\n"
                    "- **Buyer Safety Rule:** If a house has an active mortgage or CERSAI charge, obtain a written **Lender NOC** and registered **Release Deed** before executing payment.\n\n"
                    "You can run an exact EMI & eligibility simulation under **Mortgage Workspace** or **Advisor Valuation**."
                )
            if ctx.get("Application Number"):
                return (
                    f"**Mortgage Underwriting Breakdown — Application {ctx.get('Application Number')}**\n\n"
                    f"1. Monthly Debt Service (EMI): {ctx.get('Calculated EMI', 'N/A')}\n"
                    f"2. Debt-to-Income (DTI) Ratio: {ctx.get('DTI Ratio', 'N/A')}\n"
                    f"3. Loan-to-Value (LTV) Ratio: {ctx.get('LTV Ratio', 'N/A')}\n"
                    f"4. Assessed Capacity: {ctx.get('Repayment Capacity', 'N/A')}\n\n"
                    "Prudential lending norms recommend DTI under 45% and LTV below 80%. Final approval requires human credit officer verification."
                )
            return (
                "**House Mortgage & Home Loan Guidance:**\n\n"
                "- **Encumbrance & Charge Check:** Every house listing on our website displays whether it has an active bank mortgage, CERSAI charge, or clean title.\n"
                "- **EMI & Loan Eligibility:** Banks typically check your **LTV** (up to 80% of house value) and **DTI** (EMI <= 45% of income).\n"
                "- Select any house from our catalog or dropdown to inspect its exact mortgage status and estimated loan range."
            )

        # 4. Buying a House
        buy_keywords = ("buy", "purchase", "search", "find house", "recommend", "looking for", "browse", "villa", "flat", "apartment", "plot", "house", "home")
        if any(k in p_lower for k in buy_keywords):
            if has_selected_house:
                return (
                    f"**Buying Guide for {ctx.get('Property Name')}:**\n\n"
                    f"- **Asking / Estimated Price:** {ctx.get('Estimated Valuation')}\n"
                    f"- **Current Land Cost Now:** {ctx.get('Current Land Cost Now')} ({ctx.get('Current Land Rate')})\n"
                    f"- **Approx. Value After 10 Years:** {ctx.get('Approx. Total Value After 10 Years')}\n"
                    f"- **RERA Compliance:** {ctx.get('RERA Status', 'See RERA & Legal tab')}\n"
                    f"- **Mortgage Status:** {ctx.get('Mortgage & Encumbrance Status', 'See Mortgage & EC tab')}\n\n"
                    "Before paying a booking advance, check the **Blueprint & Floor Plan**, **RERA & Legal**, and **Mortgage & EC** tabs on the house's detail page."
                )
            return (
                "**Buying a House on Gruha Anwesh & VESTORA:**\n\n"
                "Here are verified houses and residential properties currently listed on our website:\n"
                f"{catalog_summary or '- Visit /properties to browse Apartments, Villas, Independent Houses, and Residential Plots.'}\n\n"
                "Select any house from the selector above to view its **current land cost**, **10-year value forecast**, **3D walkthrough**, and **legal/mortgage checks**."
            )

        # 5. Selling a House
        sell_keywords = ("sell", "list my", "selling", "register property", "my house")
        if any(k in p_lower for k in sell_keywords):
            return (
                "**Selling & Listing Your House on Gruha Anwesh:**\n\n"
                "1. **Instant AI House Valuation:** Use our **Valuation Studio** (`/dashboard/valuation`) or **Advisor Valuation** (`/valuation`) to compute fair market value using locality rates, built-up area, age, and amenities.\n"
                "2. **Register Property Listing:** Submit your house under **Properties Portfolio** (`/dashboard/properties`) to publish its carpet/super built-up breakdown, 3D digital twin, and legal disclosures.\n"
                "3. **Build Buyer Trust:** Upload your Sale Deed, Encumbrance Certificate (EC), and RERA approval documents to earn a high Transparency Score."
            )

        # 6. Legal / RERA / Risk / Area / UDS / Blueprint
        legal_keywords = ("rera", "uds", "risk", "fraud", "blueprint", "carpet", "super built", "area", "document", "deed")
        if any(k in p_lower for k in legal_keywords) and has_selected_house:
            return (
                f"**Transparency & Legal Summary — {ctx.get('Property Name')}**\n\n"
                f"- **Property Classification:** {ctx.get('Property Classification', 'Residential')}\n"
                f"- **Carpet / Built-up Area:** {ctx.get('Carpet Area', 'N/A')} / {ctx.get('Built-up Area', 'N/A')}\n"
                f"- **UDS Land Ownership:** {ctx.get('UDS Land Ownership', 'Direct Parcel Ownership')}\n"
                f"- **RERA Status:** {ctx.get('RERA Status', 'N/A')}\n"
                f"- **Mortgage Status:** {ctx.get('Mortgage & Encumbrance Status', 'N/A')}\n"
                f"- **Risk Report:** {ctx.get('Buyer Protection Risk Classification', 'N/A')}"
            )

        # 7. Off-topic Guardrail
        return (
            "I am **Gruha Anwesh House Intelligence AI**, built strictly for topics related to this website's houses.\n\n"
            "I can help you with:\n"
            "- **Buying or Searching Houses** listed on our website\n"
            "- **Selling or Valuing Your House**\n"
            "- **Checking House Mortgages, Home Loans, and CERSAI Encumbrances**\n"
            "- **Calculating a Selected House's Current Land Cost & Approx. 10-Year Projected Value**\n\n"
            "Please select a house from the menu or ask a question about buying, selling, land pricing, or house mortgages."
        )


ai_service = AIService()
