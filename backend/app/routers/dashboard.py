from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from sqlalchemy import func
from app.database import get_db
from app.models.models import (
    Profile, TargetAccount, Lead, OutreachSequence, SequenceStep
)
from app.schemas.schemas import DashboardMetrics

router = APIRouter(prefix="/api/dashboard", tags=["Dashboard"])


@router.get("/metrics", response_model=DashboardMetrics)
def get_metrics(db: Session = Depends(get_db)):
    """Aggregated funnel KPIs for the dashboard."""
    total_profiles = db.query(func.count(Profile.id)).scalar() or 0
    total_accounts = db.query(func.count(TargetAccount.id)).scalar() or 0
    total_leads = db.query(func.count(Lead.id)).scalar() or 0
    active_sequences = db.query(func.count(OutreachSequence.id)).filter(
        OutreachSequence.status == "active"
    ).scalar() or 0

    messages_pending = db.query(func.count(SequenceStep.id)).filter(
        SequenceStep.approved.is_(None)
    ).scalar() or 0
    messages_approved = db.query(func.count(SequenceStep.id)).filter(
        SequenceStep.approved.is_(True)
    ).scalar() or 0
    messages_sent = db.query(func.count(SequenceStep.id)).filter(
        SequenceStep.sent_at.isnot(None)
    ).scalar() or 0

    # Funnel counts by lead status
    funnel = {}
    for status in ["new", "contacted", "replied", "qualified", "converted"]:
        funnel[status] = db.query(func.count(Lead.id)).filter(
            Lead.status == status
        ).scalar() or 0

    return DashboardMetrics(
        total_profiles=total_profiles,
        total_accounts=total_accounts,
        total_leads=total_leads,
        active_sequences=active_sequences,
        messages_pending=messages_pending,
        messages_approved=messages_approved,
        messages_sent=messages_sent,
        funnel=funnel,
    )
