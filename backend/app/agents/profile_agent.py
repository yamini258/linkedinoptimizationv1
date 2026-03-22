from app.services.replicate_service import replicate_service
from app.models.models import Profile, AuditResult
from sqlalchemy.orm import Session


class ProfileAgent:
    """AI agent for LinkedIn profile auditing and positioning."""

    AUDIT_CATEGORIES = ["headline", "summary", "experience", "skills", "network"]

    async def audit_profile(self, profile: Profile, db: Session) -> dict:
        """Run a comprehensive audit on a LinkedIn profile."""
        system_prompt = """You are a LinkedIn profile optimization expert.
Analyze the given profile and score it across 5 categories: headline, summary, experience, skills, network.
For each category, give a score from 0-100 and provide 2-3 specific, actionable suggestions.

Respond in JSON format:
{
  "categories": [
    {"category": "headline", "score": 75, "suggestions": ["suggestion1", "suggestion2"]},
    {"category": "summary", "score": 60, "suggestions": ["suggestion1", "suggestion2"]},
    ...
  ],
  "overall_score": 70
}"""

        user_prompt = f"""Profile to audit:
- Name: {profile.full_name}
- Headline: {profile.headline or 'Not set'}
- Summary: {profile.summary or 'Not set'}
- Industry: {profile.industry or 'Not specified'}
- Location: {profile.location or 'Not specified'}
- Connections: {profile.connections_count}"""

        result = await replicate_service.generate_json(system_prompt, user_prompt)

        if "error" in result:
            return result

        # Save audit results to database
        overall_score = result.get("overall_score", 0)
        categories = result.get("categories", [])

        audit_results = []
        for cat in categories:
            audit = AuditResult(
                profile_id=profile.id,
                category=cat.get("category", "unknown"),
                score=float(cat.get("score", 0)),
                max_score=100.0,
                suggestions=cat.get("suggestions", []),
            )
            db.add(audit)
            audit_results.append(audit)

        profile.audit_score = float(overall_score)
        db.commit()

        return {
            "overall_score": overall_score,
            "categories": categories,
        }

    async def generate_positioning(self, profile: Profile, db: Session) -> str:
        """Generate a compelling positioning statement for a LinkedIn profile."""
        system_prompt = """You are a personal branding expert specializing in LinkedIn.
Create a powerful, concise positioning statement (2-3 sentences) that:
1. Clearly communicates what this person does
2. Highlights their unique value proposition
3. Speaks to their target audience
4. Uses confident, active language

Respond with ONLY the positioning statement text, no quotes or formatting."""

        user_prompt = f"""Create a positioning statement for:
- Name: {profile.full_name}
- Current Headline: {profile.headline or 'Not set'}
- Summary: {profile.summary or 'Not set'}
- Industry: {profile.industry or 'Not specified'}
- Location: {profile.location or 'Not specified'}"""

        statement = await replicate_service.generate(system_prompt, user_prompt, max_tokens=500)

        profile.positioning_statement = statement
        db.commit()

        return statement


profile_agent = ProfileAgent()
