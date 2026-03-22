from app.services.replicate_service import replicate_service
from app.models.models import TargetAccount, Lead, OutreachSequence, SequenceStep
from sqlalchemy.orm import Session


class ABMAgent:
    """AI agent for Account-Based Marketing sequence generation and lead scoring."""

    async def generate_sequence(
        self, sequence: OutreachSequence, account: TargetAccount,
        db: Session, num_steps: int = 5, channel: str = "multi-channel",
        tone: str = "professional"
    ) -> list[dict]:
        """Generate a multi-step outreach sequence using AI."""
        system_prompt = f"""You are a B2B outreach copywriting expert.
Generate a {num_steps}-step outreach sequence for a {channel} campaign.
Tone: {tone}. Each step should build on the previous one.

For each step, specify:
- step_order (1-based)
- channel (one of: linkedin_dm, linkedin_comment, email, follow_up)
- subject (for emails) or empty string
- content (the message body, 50-150 words)
- delay_days (days after previous step, first step = 0)

Respond in JSON:
{{
  "steps": [
    {{"step_order": 1, "channel": "linkedin_dm", "subject": "", "content": "...", "delay_days": 0}},
    ...
  ]
}}"""

        user_prompt = f"""Generate outreach for:
- Company: {account.company_name}
- Industry: {account.industry or 'Unknown'}
- Size: {account.employee_count or 'Unknown'} employees
- Revenue: {account.revenue_range or 'Unknown'}
- Notes: {account.notes or 'None'}

Sequence name: {sequence.name}"""

        result = await replicate_service.generate_json(system_prompt, user_prompt)

        if "error" in result:
            return [result]

        steps_data = result.get("steps", [])
        created_steps = []

        for step_data in steps_data:
            step = SequenceStep(
                sequence_id=sequence.id,
                step_order=step_data.get("step_order", 1),
                channel=step_data.get("channel", "linkedin_dm"),
                subject=step_data.get("subject", ""),
                content=step_data.get("content", ""),
                delay_days=step_data.get("delay_days", 0),
                approved=None,  # pending review
            )
            db.add(step)
            created_steps.append(step_data)

        sequence.total_steps = len(created_steps)
        db.commit()

        return created_steps

    async def score_lead(self, lead: Lead, account: TargetAccount, db: Session) -> float:
        """Score a lead based on ICP fit."""
        system_prompt = """You are a B2B lead scoring expert.
Score the lead on a 0-100 scale based on ICP (Ideal Customer Profile) fit.
Consider: title seniority, company fit, industry relevance.

Respond in JSON:
{"score": 75, "reasoning": "Brief explanation"}"""

        user_prompt = f"""Score this lead:
- Name: {lead.full_name}
- Title: {lead.title or 'Unknown'}
- Company: {account.company_name}
- Industry: {account.industry or 'Unknown'}
- Company Size: {account.employee_count or 'Unknown'}"""

        result = await replicate_service.generate_json(system_prompt, user_prompt)
        score = float(result.get("score", 50))

        lead.lead_score = score
        db.commit()

        return score

    async def discover_accounts(self, industry: str, criteria: str, count: int = 5) -> list[dict]:
        """Simulate AI-powered account discovery."""
        system_prompt = f"""You are a B2B sales intelligence expert.
Generate {count} realistic but fictional target companies for ABM outreach.
Each should fit the given industry and criteria.

Respond in JSON:
{{
  "accounts": [
    {{
      "company_name": "...",
      "industry": "...",
      "website": "https://...",
      "employee_count": 500,
      "revenue_range": "$10M-$50M",
      "reason": "Brief reason why this is a good target"
    }},
    ...
  ]
}}"""

        user_prompt = f"""Find target accounts:
- Industry: {industry}
- Criteria: {criteria or 'General fit'}
- Number needed: {count}"""

        result = await replicate_service.generate_json(system_prompt, user_prompt)
        return result.get("accounts", [])


abm_agent = ABMAgent()
