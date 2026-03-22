from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.database import get_db
from app.models.models import Profile, AuditResult
from app.schemas.schemas import (
    ProfileCreate, ProfileUpdate, ProfileResponse,
    AuditResponse, AuditResultResponse
)
from app.agents.profile_agent import profile_agent
from app.services.scraping_service import scraping_service

router = APIRouter(prefix="/api/profiles", tags=["Profiles"])


@router.get("/", response_model=list[ProfileResponse])
def list_profiles(skip: int = 0, limit: int = 50, db: Session = Depends(get_db)):
    return db.query(Profile).offset(skip).limit(limit).all()


@router.post("/", response_model=ProfileResponse, status_code=201)
def create_profile(data: ProfileCreate, db: Session = Depends(get_db)):
    profile = Profile(**data.model_dump())
    db.add(profile)
    db.commit()
    db.refresh(profile)
    return profile


@router.get("/{profile_id}", response_model=ProfileResponse)
def get_profile(profile_id: str, db: Session = Depends(get_db)):
    profile = db.query(Profile).filter(Profile.id == profile_id).first()
    if not profile:
        raise HTTPException(404, "Profile not found")
    return profile


@router.patch("/{profile_id}", response_model=ProfileResponse)
def update_profile(profile_id: str, data: ProfileUpdate, db: Session = Depends(get_db)):
    profile = db.query(Profile).filter(Profile.id == profile_id).first()
    if not profile:
        raise HTTPException(404, "Profile not found")
    for key, value in data.model_dump(exclude_none=True).items():
        setattr(profile, key, value)
    db.commit()
    db.refresh(profile)
    return profile


@router.delete("/{profile_id}", status_code=204)
def delete_profile(profile_id: str, db: Session = Depends(get_db)):
    profile = db.query(Profile).filter(Profile.id == profile_id).first()
    if not profile:
        raise HTTPException(404, "Profile not found")
    db.delete(profile)
    db.commit()


@router.post("/{profile_id}/audit")
async def audit_profile(profile_id: str, db: Session = Depends(get_db)):
    profile = db.query(Profile).filter(Profile.id == profile_id).first()
    if not profile:
        raise HTTPException(404, "Profile not found")
    result = await profile_agent.audit_profile(profile, db)
    return result


@router.post("/{profile_id}/positioning")
async def generate_positioning(profile_id: str, db: Session = Depends(get_db)):
    profile = db.query(Profile).filter(Profile.id == profile_id).first()
    if not profile:
        raise HTTPException(404, "Profile not found")
    statement = await profile_agent.generate_positioning(profile, db)
    return {"positioning_statement": statement}


@router.post("/scrape")
async def scrape_profile(linkedin_url: str, db: Session = Depends(get_db)):
    """Scrape (simulated) a LinkedIn profile and save it."""
    data = await scraping_service.scrape_profile(linkedin_url)
    profile = Profile(**data)
    db.add(profile)
    db.commit()
    db.refresh(profile)
    return profile
