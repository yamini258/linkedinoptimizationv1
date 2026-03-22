from app.models.models import Lead, TargetAccount
from sqlalchemy.orm import Session


class LeadScoringService:
    """Rule-based lead scoring as a fallback when AI scoring isn't needed."""

    TITLE_SCORES = {
        "ceo": 95, "cto": 90, "cfo": 90, "coo": 85, "cmo": 85,
        "vp": 80, "vice president": 80,
        "director": 70, "head": 70,
        "senior manager": 60, "manager": 55,
        "senior": 50, "lead": 50,
    }

    def score_by_title(self, title: str) -> float:
        """Score based on job title seniority."""
        title_lower = title.lower()
        for keyword, score in self.TITLE_SCORES.items():
            if keyword in title_lower:
                return float(score)
        return 30.0  # default for unrecognized titles

    def score_by_company_size(self, employee_count: int) -> float:
        """Score based on company size (mid-market sweet spot)."""
        if employee_count >= 100 and employee_count <= 1000:
            return 90.0
        elif employee_count > 1000 and employee_count <= 5000:
            return 75.0
        elif employee_count > 5000:
            return 60.0
        elif employee_count >= 50:
            return 70.0
        return 40.0

    def composite_score(self, lead: Lead, account: TargetAccount) -> float:
        """Calculate composite lead score."""
        title_score = self.score_by_title(lead.title)
        size_score = self.score_by_company_size(account.employee_count)
        return round((title_score * 0.6 + size_score * 0.4), 1)


lead_scoring_service = LeadScoringService()
