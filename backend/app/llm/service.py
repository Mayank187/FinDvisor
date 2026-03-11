import json
import logging
from pathlib import Path

from app.config import get_settings
from app.llm.client import OllamaClient

logger = logging.getLogger(__name__)

PROMPTS_DIR = Path(__file__).resolve().parent.parent.parent / "prompts"


def _load_prompt(filename: str, fallback: str) -> str:
    path = PROMPTS_DIR / filename
    try:
        return path.read_text(encoding="utf-8")
    except FileNotFoundError:
        logger.debug("Prompt file %s not found, using inline fallback.", filename)
        return fallback


class LLMService:
    def __init__(self) -> None:
        s = get_settings()
        self.client = OllamaClient(
            base_url=s.OLLAMA_BASE_URL,
            model=s.OLLAMA_MODEL,
            timeout=s.OLLAMA_TIMEOUT,
            temperature=s.OLLAMA_TEMPERATURE,
        )

    async def categorize_transaction(self, description: str, merchant: str | None, amount: float) -> dict | None:
        system = _load_prompt(
            "transaction_categorizer.txt",
            "You are a transaction categorizer for Indian personal finance. Given a transaction description, merchant, and amount, return a JSON object with 'category' (string) and 'confidence' (float 0-1). Use common Indian expense categories.",
        )
        user_prompt = f"Description: {description}\nMerchant: {merchant or 'Unknown'}\nAmount: ₹{amount}"
        result = await self.client.generate(system, user_prompt, json_mode=True)
        if result:
            try:
                return json.loads(result)
            except json.JSONDecodeError:
                return None
        return None

    async def generate_monthly_summary(self, financial_data: dict) -> str | None:
        system = _load_prompt(
            "monthly_summary.txt",
            "You are a personal finance analyst. Given the user's monthly financial data, write a brief, friendly narrative summary highlighting key points, areas of concern, and wins. Use Indian Rupee (₹). Be concise — 3-5 sentences.",
        )
        user_prompt = json.dumps(financial_data, default=str)
        return await self.client.generate(system, user_prompt)

    async def budget_coaching(self, budget_data: dict) -> str | None:
        system = _load_prompt(
            "budget_coach.txt",
            "You are a budget coach for Indian users. Given budget data with allocated amounts and spending, provide specific, actionable advice. Mention specific categories. Be encouraging but honest. 3-5 bullet points.",
        )
        user_prompt = json.dumps(budget_data, default=str)
        return await self.client.generate(system, user_prompt)

    async def goal_feasibility(self, goal_data: dict) -> str | None:
        system = _load_prompt(
            "goal_feasibility.txt",
            "You are a financial goal analyst. Given goal details (target, current savings, monthly contribution, timeline), assess feasibility. Suggest adjustments if needed. Be realistic and specific. Indian context.",
        )
        user_prompt = json.dumps(goal_data, default=str)
        return await self.client.generate(system, user_prompt)

    async def explain_anomaly(self, transaction_data: dict, context: dict) -> str | None:
        system = _load_prompt(
            "anomaly_explainer.txt",
            "You are a spending analyst. A transaction has been flagged as unusual. Explain why it's unusual compared to the user's typical spending in that category. Suggest whether it's a one-time event or a concern. Be brief.",
        )
        user_prompt = json.dumps({"transaction": transaction_data, "context": context}, default=str)
        return await self.client.generate(system, user_prompt)

    async def advisor_chat(self, user_message: str, financial_context: dict, chat_history: list) -> dict:
        system = _load_prompt(
            "advisor_chat_system.txt",
            "You are Findvisor, an AI personal finance advisor for Indian users. Use the provided financial data to answer questions. Never invent numbers — only use what's provided. Be practical and India-context aware. Suggest follow-up questions. Label your output as guidance, not professional financial advice.",
        )
        history_text = ""
        for msg in chat_history[-10:]:
            history_text += f"{msg['role'].upper()}: {msg['content']}\n"

        user_prompt = f"### Financial Context ###\n{json.dumps(financial_context, default=str)}\n\n### Chat History ###\n{history_text}\n### User Message ###\n{user_message}\n\nRespond with a JSON object containing 'reply' (string) and 'suggestions' (list of 2-3 follow-up question strings)."

        result = await self.client.generate(system, user_prompt, json_mode=True)
        if result:
            try:
                parsed = json.loads(result)
                return {
                    "reply": parsed.get("reply", result),
                    "suggestions": parsed.get("suggestions", []),
                }
            except json.JSONDecodeError:
                return {"reply": result, "suggestions": []}
        return {
            "reply": "I'm unable to connect to the AI service right now. Please try again later.",
            "suggestions": ["What's my spending this month?", "How are my goals progressing?"],
        }

    async def generate_insights(self, financial_snapshot: dict) -> list[dict] | None:
        system = "You are a financial insights engine. Given a snapshot of the user's finances, generate 3-5 actionable insights. Return a JSON array where each item has 'type' (anomaly/budget_warning/saving_opportunity/goal_delay/debt_risk/general), 'title' (short), 'content' (1-2 sentences), and 'severity' (info/warning/alert)."
        user_prompt = json.dumps(financial_snapshot, default=str)
        result = await self.client.generate(system, user_prompt, json_mode=True)
        if result:
            try:
                parsed = json.loads(result)
                if isinstance(parsed, list):
                    return parsed
                return parsed.get("insights", [])
            except json.JSONDecodeError:
                return None
        return None

    async def financial_score_interpretation(self, score_data: dict) -> str | None:
        system = "You are a financial health interpreter. Given a financial health score breakdown, write a 3-4 sentence narrative explaining the score, highlighting strengths and areas for improvement. Be encouraging and specific. Indian context."
        user_prompt = json.dumps(score_data, default=str)
        return await self.client.generate(system, user_prompt)
