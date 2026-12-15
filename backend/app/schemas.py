from pydantic import BaseModel, ConfigDict
from typing import Literal, Optional


# ==========================================
# REGISTRATION SCHEMA
# ==========================================

class UserCreate(BaseModel):
    full_name: str
    email: str
    password: str
    role: Literal["student", "mentor"]


# ==========================================
# LOGIN SCHEMA
# ==========================================

class UserLogin(BaseModel):
    email: str
    password: str


# ==========================================
# PROFILE RESPONSE SCHEMA
# ==========================================

class ProfileResponse(BaseModel):
    full_name: str
    bio: Optional[str] = None
    education: Optional[str] = None
    college: Optional[str] = None

    model_config = ConfigDict(from_attributes=True)


# ==========================================
# USER RESPONSE SCHEMA
# ==========================================

class UserResponse(BaseModel):
    id: int
    email: str
    role: str
    is_active: bool
    profile: Optional[ProfileResponse] = None

    model_config = ConfigDict(from_attributes=True)

# ==========================================
# PROFILE UPDATE SCHEMA
# ==========================================

class ProfileUpdate(BaseModel):
    full_name: Optional[str] = None
    bio: Optional[str] = None
    education: Optional[str] = None
    college: Optional[str] = None
    profile_picture: Optional[str] = None

# ==========================================
# SKILL SCHEMAS
# ==========================================

class SkillCreate(BaseModel):
    name: str


class SkillResponse(BaseModel):
    id: int
    name: str

    model_config = ConfigDict(from_attributes=True)

from datetime import datetime

class SessionCreate(BaseModel):
    mentor_id: int
    title: str
    description: Optional[str] = None
    scheduled_at: datetime

# ==========================================
# MESSAGE SCHEMAS
# ==========================================

class MessageCreate(BaseModel):
    content: str


class MessageResponse(BaseModel):
    id: int
    session_id: int
    sender_id: int
    content: str
    sent_at: datetime

    model_config = ConfigDict(from_attributes=True)

class CodeSave(BaseModel):
    code: str
