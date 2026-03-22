from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.database import get_db
from app.models.models import OutreachSequence, SequenceStep, TargetAccount
from app.schemas.schemas import (
    SequenceCreate, SequenceUpdate, SequenceResponse,
    SequenceGenerateRequest, StepApprovalRequest, StepResponse
)
from app.agents.abm_agent import abm_agent

router = APIRouter(prefix="/api/sequences", tags=["Outreach Sequences"])


@router.get("/", response_model=list[SequenceResponse])
def list_sequences(skip: int = 0, limit: int = 50, db: Session = Depends(get_db)):
    return db.query(OutreachSequence).offset(skip).limit(limit).all()


@router.post("/", response_model=SequenceResponse, status_code=201)
def create_sequence(data: SequenceCreate, db: Session = Depends(get_db)):
    sequence = OutreachSequence(**data.model_dump())
    db.add(sequence)
    db.commit()
    db.refresh(sequence)
    return sequence


@router.get("/{sequence_id}", response_model=SequenceResponse)
def get_sequence(sequence_id: str, db: Session = Depends(get_db)):
    seq = db.query(OutreachSequence).filter(OutreachSequence.id == sequence_id).first()
    if not seq:
        raise HTTPException(404, "Sequence not found")
    return seq


@router.patch("/{sequence_id}", response_model=SequenceResponse)
def update_sequence(sequence_id: str, data: SequenceUpdate, db: Session = Depends(get_db)):
    seq = db.query(OutreachSequence).filter(OutreachSequence.id == sequence_id).first()
    if not seq:
        raise HTTPException(404, "Sequence not found")
    for key, value in data.model_dump(exclude_none=True).items():
        setattr(seq, key, value)
    db.commit()
    db.refresh(seq)
    return seq


@router.delete("/{sequence_id}", status_code=204)
def delete_sequence(sequence_id: str, db: Session = Depends(get_db)):
    seq = db.query(OutreachSequence).filter(OutreachSequence.id == sequence_id).first()
    if not seq:
        raise HTTPException(404, "Sequence not found")
    db.delete(seq)
    db.commit()


@router.post("/{sequence_id}/generate")
async def generate_steps(
    sequence_id: str,
    req: SequenceGenerateRequest,
    db: Session = Depends(get_db)
):
    """AI-generate outreach steps for a sequence."""
    seq = db.query(OutreachSequence).filter(OutreachSequence.id == sequence_id).first()
    if not seq:
        raise HTTPException(404, "Sequence not found")

    account = None
    if seq.account_id:
        account = db.query(TargetAccount).filter(TargetAccount.id == seq.account_id).first()

    if not account:
        # Create a placeholder account for standalone sequences
        account = TargetAccount(company_name="General Outreach", industry="Various")

    steps = await abm_agent.generate_sequence(
        seq, account, db,
        num_steps=req.num_steps,
        channel=req.channel,
        tone=req.tone
    )
    return {"sequence_id": sequence_id, "steps_generated": len(steps), "steps": steps}


@router.get("/{sequence_id}/steps", response_model=list[StepResponse])
def list_steps(sequence_id: str, db: Session = Depends(get_db)):
    return db.query(SequenceStep).filter(
        SequenceStep.sequence_id == sequence_id
    ).order_by(SequenceStep.step_order).all()


@router.patch("/{sequence_id}/steps/{step_id}/approve")
def approve_step(
    sequence_id: str, step_id: str,
    req: StepApprovalRequest,
    db: Session = Depends(get_db)
):
    """Approve or reject an AI-generated message step."""
    step = db.query(SequenceStep).filter(
        SequenceStep.id == step_id,
        SequenceStep.sequence_id == sequence_id
    ).first()
    if not step:
        raise HTTPException(404, "Step not found")

    step.approved = req.approved
    if req.edited_content:
        step.content = req.edited_content
    db.commit()
    db.refresh(step)

    return {"step_id": step_id, "approved": step.approved, "content": step.content}


@router.get("/pending/interventions")
def list_pending_interventions(db: Session = Depends(get_db)):
    """Get all steps awaiting human approval across all sequences."""
    pending = db.query(SequenceStep).filter(
        SequenceStep.approved.is_(None)
    ).order_by(SequenceStep.created_at.desc()).all()

    results = []
    for step in pending:
        seq = db.query(OutreachSequence).filter(OutreachSequence.id == step.sequence_id).first()
        results.append({
            "step": {
                "id": step.id,
                "sequence_id": step.sequence_id,
                "step_order": step.step_order,
                "channel": step.channel,
                "subject": step.subject,
                "content": step.content,
                "delay_days": step.delay_days,
                "created_at": step.created_at.isoformat(),
            },
            "sequence_name": seq.name if seq else "Unknown",
        })
    return {"pending": results, "count": len(results)}
