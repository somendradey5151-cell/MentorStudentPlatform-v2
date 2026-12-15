from sqlalchemy import (
    Column,
    Integer,
    String,
    Text,
    Boolean,
    DateTime,
    ForeignKey,
    UniqueConstraint
)

from sqlalchemy.orm import relationship
from datetime import datetime, timezone

from app.database import Base


# ==========================================
# 1. USERS TABLE
# ==========================================

class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)

    email = Column(String(255), unique=True, nullable=False, index=True)

    hashed_password = Column(String(255), nullable=False)

    role = Column(String(20), nullable=False)
    # Role can be: student, mentor, admin

    is_active = Column(Boolean, default=True)

    created_at = Column(
        DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc)
    )

    profile = relationship(
        "Profile",
        back_populates="user",
        uselist=False,
        cascade="all, delete-orphan"
    )


# ==========================================
# 2. PROFILES TABLE
# ==========================================

class Profile(Base):
    __tablename__ = "profiles"

    id = Column(Integer, primary_key=True, index=True)

    user_id = Column(
        Integer,
        ForeignKey("users.id"),
        unique=True,
        nullable=False
    )

    full_name = Column(String(100), nullable=False)

    bio = Column(Text, nullable=True)

    education = Column(String(200), nullable=True)

    college = Column(String(200), nullable=True)

    profile_picture = Column(String(500), nullable=True)

    user = relationship("User", back_populates="profile")


# ==========================================
# 3. SKILLS TABLE
# ==========================================

class Skill(Base):
    __tablename__ = "skills"

    id = Column(Integer, primary_key=True, index=True)

    name = Column(String(100), unique=True, nullable=False)


# ==========================================
# 4. MENTOR SKILLS TABLE
# ==========================================

class MentorSkill(Base):
    __tablename__ = "mentor_skills"

    id = Column(Integer, primary_key=True, index=True)

    mentor_id = Column(
        Integer,
        ForeignKey("users.id"),
        nullable=False
    )

    skill_id = Column(
        Integer,
        ForeignKey("skills.id"),
        nullable=False
    )

    __table_args__ = (
        UniqueConstraint(
            "mentor_id",
            "skill_id",
            name="unique_mentor_skill"
        ),
    )


# ==========================================
# 5. SESSIONS TABLE
# ==========================================

class MentorshipSession(Base):
    __tablename__ = "sessions"

    id = Column(Integer, primary_key=True, index=True)

    mentor_id = Column(
        Integer,
        ForeignKey("users.id"),
        nullable=False
    )

    student_id = Column(
        Integer,
        ForeignKey("users.id"),
        nullable=False
    )

    title = Column(String(200), nullable=False)

    description = Column(Text, nullable=True)

    scheduled_at = Column(DateTime(timezone=True), nullable=False)

    status = Column(String(30), default="pending")
    # pending, accepted, rejected, completed, cancelled

    created_at = Column(
        DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc)
    )


# ==========================================
# 6. MESSAGES TABLE
# ==========================================

class Message(Base):
    __tablename__ = "messages"

    id = Column(Integer, primary_key=True, index=True)

    session_id = Column(
        Integer,
        ForeignKey("sessions.id"),
        nullable=False
    )

    sender_id = Column(
        Integer,
        ForeignKey("users.id"),
        nullable=False
    )

    content = Column(Text, nullable=False)

    sent_at = Column(
        DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc)
    )


# ==========================================
# 7. AVAILABILITY TABLE
# ==========================================

class Availability(Base):
    __tablename__ = "availability"

    id = Column(Integer, primary_key=True, index=True)

    mentor_id = Column(
        Integer,
        ForeignKey("users.id"),
        nullable=False
    )

    start_time = Column(DateTime(timezone=True), nullable=False)

    end_time = Column(DateTime(timezone=True), nullable=False)

    is_booked = Column(Boolean, default=False)

class CodeSnapshot(Base):
    __tablename__ = "code_snapshots"

    session_id = Column(Integer, ForeignKey("sessions.id"), primary_key=True)
    code = Column(Text, nullable=False, default="")
