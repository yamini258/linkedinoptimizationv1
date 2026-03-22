import json
import replicate
from app.config import get_settings

settings = get_settings()


class ReplicateService:
    """Thin wrapper around Replicate API for LLM text generation."""

    def __init__(self):
        self.model = settings.REPLICATE_MODEL

    async def generate(self, system_prompt: str, user_prompt: str, max_tokens: int = 2048) -> str:
        """Generate text using Replicate's LLM."""
        try:
            output = replicate.run(
                self.model,
                input={
                    "system_prompt": system_prompt,
                    "prompt": user_prompt,
                    "max_tokens": max_tokens,
                    "temperature": 0.7,
                    "top_p": 0.9,
                }
            )
            # Replicate streams output as an iterator of strings
            result = "".join(output)
            return result.strip()
        except Exception as e:
            return f"[AI Generation Error: {str(e)}]"

    async def generate_json(self, system_prompt: str, user_prompt: str) -> dict:
        """Generate structured JSON output from the LLM."""
        json_system = (
            system_prompt
            + "\n\nIMPORTANT: You MUST respond with valid JSON only. "
            "No markdown, no explanation, no code fences. Just raw JSON."
        )
        raw = await self.generate(json_system, user_prompt, max_tokens=3000)

        # Try to extract JSON from response
        raw = raw.strip()
        if raw.startswith("```"):
            lines = raw.split("\n")
            raw = "\n".join(lines[1:-1] if lines[-1].startswith("```") else lines[1:])

        try:
            return json.loads(raw)
        except json.JSONDecodeError:
            # Attempt to find JSON object in output
            start = raw.find("{")
            end = raw.rfind("}") + 1
            if start >= 0 and end > start:
                try:
                    return json.loads(raw[start:end])
                except json.JSONDecodeError:
                    pass
            return {"error": "Failed to parse AI response", "raw": raw[:500]}


replicate_service = ReplicateService()
