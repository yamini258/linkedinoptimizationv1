from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.database import get_db
from app.models.models import TargetAccount, Lead
from app.schemas.schemas import (
    AccountCreate, AccountUpdate, AccountResponse,
    AccountDiscoverRequest, LeadCreate, LeadResponse
)
from app.agents.abm_agent import abm_agent
from app.services.lead_scoring import lead_scoring_service

router = APIRouter(prefix="/api/accounts", tags=["Target Accounts"])


@router.get("/", response_model=list[AccountResponse])
def list_accounts(skip: int = 0, limit: int = 50, db: Session = Depends(get_db)):
    return db.query(TargetAccount).offset(skip).limit(limit).all()


@router.post("/", response_model=AccountResponse, status_code=201)
def create_account(data: AccountCreate, db: Session = Depends(get_db)):
    account = TargetAccount(**data.model_dump())
    db.add(account)
    db.commit()
    db.refresh(account)
    return account


@router.get("/{account_id}", response_model=AccountResponse)
def get_account(account_id: str, db: Session = Depends(get_db)):
    account = db.query(TargetAccount).filter(TargetAccount.id == account_id).first()
    if not account:
        raise HTTPException(404, "Account not found")
    return account


@router.patch("/{account_id}", response_model=AccountResponse)
def update_account(account_id: str, data: AccountUpdate, db: Session = Depends(get_db)):
    account = db.query(TargetAccount).filter(TargetAccount.id == account_id).first()
    if not account:
        raise HTTPException(404, "Account not found")
    for key, value in data.model_dump(exclude_none=True).items():
        setattr(account, key, value)
    db.commit()
    db.refresh(account)
    return account


@router.delete("/{account_id}", status_code=204)
def delete_account(account_id: str, db: Session = Depends(get_db)):
    account = db.query(TargetAccount).filter(TargetAccount.id == account_id).first()
    if not account:
        raise HTTPException(404, "Account not found")
    db.delete(account)
    db.commit()


@router.post("/discover")
async def discover_accounts(req: AccountDiscoverRequest, db: Session = Depends(get_db)):
    """AI-powered account discovery — returns simulated potential target accounts."""
    accounts = await abm_agent.discover_accounts(req.industry, req.criteria, req.count)
    return {"accounts": accounts}


# ─── Leads (nested under accounts) ────────────────────────
@router.get("/{account_id}/leads", response_model=list[LeadResponse])
def list_leads(account_id: str, db: Session = Depends(get_db)):
    return db.query(Lead).filter(Lead.account_id == account_id).all()


@router.post("/{account_id}/leads", response_model=LeadResponse, status_code=201)
def create_lead(account_id: str, data: LeadCreate, db: Session = Depends(get_db)):
    account = db.query(TargetAccount).filter(TargetAccount.id == account_id).first()
    if not account:
        raise HTTPException(404, "Account not found")
    lead = Lead(account_id=account_id, full_name=data.full_name,
                title=data.title, linkedin_url=data.linkedin_url, email=data.email)
    db.add(lead)
    db.commit()
    db.refresh(lead)
    return lead


@router.post("/{account_id}/leads/{lead_id}/score")
async def score_lead(account_id: str, lead_id: str, db: Session = Depends(get_db)):
    lead = db.query(Lead).filter(Lead.id == lead_id, Lead.account_id == account_id).first()
    if not lead:
        raise HTTPException(404, "Lead not found")
    account = db.query(TargetAccount).filter(TargetAccount.id == account_id).first()

    # Use rule-based scoring (fast, no API cost)
    score = lead_scoring_service.composite_score(lead, account)
    lead.lead_score = score
    db.commit()

    return {"lead_id": lead_id, "score": score}
