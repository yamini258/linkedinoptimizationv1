from datetime import datetime
from pydantic import BaseModel, Field
from typing import Optional


# ─── Profile ───────────────────────────────────────────────
class ProfileCreate(BaseModel):
    linkedin_url: str
    full_name: str
    headline: str = ""
    summary: str = ""
    industry: str = ""
    location: str = ""
    connections_count: int = 0


class ProfileUpdate(BaseModel):
    headline: Optional[str] = None
    summary: Optional[str] = None
    industry: Optional[str] = None
    location: Optional[str] = None
    connections_count: Optional[int] = None


class ProfileResponse(BaseModel):
    id: str
    linkedin_url: str
    full_name: str
    headline: str
    summary: str
    industry: str
    location: str
    connections_count: int
    audit_score: Optional[float]
    positioning_statement: Optional[str]
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True


# ─── Audit Result ──────────────────────────────────────────
class AuditResultResponse(BaseModel):
    id: str
    profile_id: str
    category: str
    score: float
    max_score: float
    suggestions: list
    created_at: datetime

    class Config:
        from_attributes = True


class AuditResponse(BaseModel):
    overall_score: float
    categories: list[AuditResultResponse]
    positioning_statement: Optional[str] = None


# ─── Target Account ───────────────────────────────────────
class AccountCreate(BaseModel):
    company_name: str
    industry: str = ""
    website: str = ""
    employee_count: int = 0
    revenue_range: str = ""
    notes: str = ""


class AccountUpdate(BaseModel):
    company_name: Optional[str] = None
    industry: Optional[str] = None
    website: Optional[str] = None
    employee_count: Optional[int] = None
    revenue_range: Optional[str] = None
    status: Optional[str] = None
    notes: Optional[str] = None


class AccountResponse(BaseModel):
    id: str
    company_name: str
    industry: str
    website: str
    employee_count: int
    revenue_range: str
    icp_score: Optional[float]
    status: str
    notes: str
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True


class AccountDiscoverRequest(BaseModel):
    industry: str
    criteria: str = ""
    count: int = Field(default=5, ge=1, le=20)


# ─── Lead ──────────────────────────────────────────────────
class LeadCreate(BaseModel):
    account_id: str
    full_name: str
    title: str = ""
    linkedin_url: str = ""
    email: str = ""


class LeadResponse(BaseModel):
    id: str
    account_id: str
    full_name: str
    title: str
    linkedin_url: str
    email: str
    lead_score: Optional[float]
    status: str
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True


# ─── Outreach Sequence ────────────────────────────────────
class SequenceCreate(BaseModel):
    name: str
    account_id: Optional[str] = None
    channel: str = "linkedin"


class SequenceUpdate(BaseModel):
    name: Optional[str] = None
    status: Optional[str] = None
    channel: Optional[str] = None


class StepResponse(BaseModel):
    id: str
    sequence_id: str
    step_order: int
    channel: str
    subject: str
    content: str
    delay_days: int
    approved: Optional[bool]
    sent_at: Optional[datetime]
    created_at: datetime

    class Config:
        from_attributes = True


class SequenceResponse(BaseModel):
    id: str
    name: str
    account_id: Optional[str]
    channel: str
    status: str
    total_steps: int
    created_at: datetime
    updated_at: datetime
    steps: list[StepResponse] = []

    class Config:
        from_attributes = True


class SequenceGenerateRequest(BaseModel):
    channel: str = "multi-channel"
    num_steps: int = Field(default=5, ge=1, le=10)
    tone: str = "professional"


class StepApprovalRequest(BaseModel):
    approved: bool
    edited_content: Optional[str] = None


# ─── Dashboard ─────────────────────────────────────────────
class DashboardMetrics(BaseModel):
    total_profiles: int
    total_accounts: int
    total_leads: int
    active_sequences: int
    messages_pending: int
    messages_approved: int
    messages_sent: int
    funnel: dict  # discovered, contacted, replied, converted
