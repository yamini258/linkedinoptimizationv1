import uuid
from datetime import datetime
from sqlalchemy import (
    Column, String, Integer, Float, Text, Boolean, DateTime,
    ForeignKey, JSON
)
from sqlalchemy.orm import relationship
from app.database import Base


def generate_uuid():
    return str(uuid.uuid4())


class Profile(Base):
    __tablename__ = "profiles"

    id = Column(String, primary_key=True, default=generate_uuid)
    linkedin_url = Column(String(500), nullable=False)
    full_name = Column(String(200), nullable=False)
    headline = Column(String(500), default="")
    summary = Column(Text, default="")
    industry = Column(String(200), default="")
    location = Column(String(200), default="")
    connections_count = Column(Integer, default=0)
    audit_score = Column(Float, nullable=True)
    positioning_statement = Column(Text, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    audit_results = relationship("AuditResult", back_populates="profile", cascade="all, delete-orphan")


class AuditResult(Base):
    __tablename__ = "audit_results"

    id = Column(String, primary_key=True, default=generate_uuid)
    profile_id = Column(String, ForeignKey("profiles.id", ondelete="CASCADE"), nullable=False)
    category = Column(String(100), nullable=False)  # headline, summary, experience, skills, network
    score = Column(Float, nullable=False)
    max_score = Column(Float, default=100.0)
    suggestions = Column(JSON, default=list)
    created_at = Column(DateTime, default=datetime.utcnow)

    profile = relationship("Profile", back_populates="audit_results")


class TargetAccount(Base):
    __tablename__ = "target_accounts"

    id = Column(String, primary_key=True, default=generate_uuid)
    company_name = Column(String(300), nullable=False)
    industry = Column(String(200), default="")
    website = Column(String(500), default="")
    employee_count = Column(Integer, default=0)
    revenue_range = Column(String(100), default="")
    icp_score = Column(Float, nullable=True)
    status = Column(String(50), default="discovered")  # discovered, researched, engaged, converted
    notes = Column(Text, default="")
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    leads = relationship("Lead", back_populates="account", cascade="all, delete-orphan")
    sequences = relationship("OutreachSequence", back_populates="account", cascade="all, delete-orphan")


class Lead(Base):
    __tablename__ = "leads"

    id = Column(String, primary_key=True, default=generate_uuid)
    account_id = Column(String, ForeignKey("target_accounts.id", ondelete="CASCADE"), nullable=False)
    full_name = Column(String(200), nullable=False)
    title = Column(String(300), default="")
    linkedin_url = Column(String(500), default="")
    email = Column(String(300), default="")
    lead_score = Column(Float, nullable=True)
    status = Column(String(50), default="new")  # new, contacted, replied, qualified, converted
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    account = relationship("TargetAccount", back_populates="leads")


class OutreachSequence(Base):
    __tablename__ = "outreach_sequences"

    id = Column(String, primary_key=True, default=generate_uuid)
    name = Column(String(300), nullable=False)
    account_id = Column(String, ForeignKey("target_accounts.id", ondelete="CASCADE"), nullable=True)
    channel = Column(String(50), default="linkedin")  # linkedin, email, multi-channel
    status = Column(String(50), default="draft")  # draft, active, paused, completed
    total_steps = Column(Integer, default=0)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    account = relationship("TargetAccount", back_populates="sequences")
    steps = relationship("SequenceStep", back_populates="sequence", cascade="all, delete-orphan",
                         order_by="SequenceStep.step_order")


class SequenceStep(Base):
    __tablename__ = "sequence_steps"

    id = Column(String, primary_key=True, default=generate_uuid)
    sequence_id = Column(String, ForeignKey("outreach_sequences.id", ondelete="CASCADE"), nullable=False)
    step_order = Column(Integer, nullable=False)
    channel = Column(String(50), default="linkedin")  # linkedin_dm, linkedin_comment, email, follow_up
    subject = Column(String(500), default="")
    content = Column(Text, nullable=False)
    delay_days = Column(Integer, default=0)  # days after previous step
    approved = Column(Boolean, nullable=True)  # None = pending, True = approved, False = rejected
    sent_at = Column(DateTime, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)

    sequence = relationship("OutreachSequence", back_populates="steps")
