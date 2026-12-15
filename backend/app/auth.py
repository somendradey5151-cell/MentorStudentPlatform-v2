from datetime import datetime, timedelta, timezone

from fastapi import (
    APIRouter,
    Depends,
    HTTPException,
    status
)

from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from sqlalchemy.orm import Session

from app import models

from app.database import get_db

from app.models import (
    User,
    Profile,
    Skill,
    MentorSkill,
    Message
)

from app.schemas import (
    UserCreate,
    ProfileUpdate,
    SkillCreate,
    UserLogin,
    SessionCreate,
    MessageCreate,
    MessageResponse,
    CodeSave
)

from app.security import (
    get_password_hash,
    verify_password,
    create_access_token,
    decode_access_token
)

router = APIRouter(
    prefix="/auth",
    tags=["Authentication"]
)


# ==========================================
# USER REGISTRATION
# ==========================================

@router.post("/register")
def register_user(
    user_data: UserCreate,
    db: Session = Depends(get_db)
):

    # Step 1: Check whether email already exists
    existing_user = db.query(User).filter(
        User.email == user_data.email
    ).first()

    if existing_user:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Email already registered"
        )

    # Step 2: Hash the password
    hashed_password = get_password_hash(
        user_data.password
    )

    # Step 3: Create the user
    new_user = User(
        email=user_data.email,
        hashed_password=hashed_password,
        role=user_data.role
    )

    # Step 4: Create the user's profile
    new_user.profile = Profile(
        full_name=user_data.full_name
    )

    # Step 5: Save everything in the database
    try:
        db.add(new_user)
        db.commit()
        db.refresh(new_user)

    except Exception:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Registration failed"
        )

    # Step 6: Return account details
    return {
        "message": "Registration successful",
        "user": {
            "id": new_user.id,
            "full_name": new_user.profile.full_name,
            "email": new_user.email,
            "role": new_user.role
        }
    }

# ==========================================
# USER LOGIN
# ==========================================

@router.post("/login")
def login_user(
    user_data: UserLogin,
    db: Session = Depends(get_db)
):

    # Step 1: Find the user using email
    user = db.query(User).filter(
        User.email == user_data.email
    ).first()

    # Step 2: Check whether user exists
    if not user:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password"
        )

    # Step 3: Verify the password
    if not verify_password(
        user_data.password,
        user.hashed_password
    ):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password"
        )

    # Step 4: Check whether account is active
    if not user.is_active:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Account is inactive"
        )

    # Step 5: Generate JWT access token
    access_token = create_access_token(user.id)

    # Step 6: Return login response
    return {
        "message": "Login successful",
        "access_token": access_token,
        "token_type": "bearer",
        "user": {
            "id": user.id,
            "email": user.email,
            "role": user.role
        }
    }
# ==========================================
# PROTECTED ROUTES
# ==========================================

security = HTTPBearer()


def get_current_user(
    credentials: HTTPAuthorizationCredentials = Depends(security),
    db: Session = Depends(get_db)
):

    # Step 1: Get JWT token
    token = credentials.credentials

    # Step 2: Decode and verify token
    user_id = decode_access_token(token)

    if user_id is None:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid or expired token",
            headers={"WWW-Authenticate": "Bearer"}
        )

    # Step 3: Find user in database
    user = db.query(User).filter(
        User.id == user_id
    ).first()

    if user is None or not user.is_active:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="User not found or inactive",
            headers={"WWW-Authenticate": "Bearer"}
        )

    return user


# ==========================================
# GET CURRENT LOGGED-IN USER
# ==========================================

@router.get("/me")
def get_my_profile(
    current_user: User = Depends(get_current_user)
):

    return {
        "message": "Authenticated successfully",
        "user": {
            "id": current_user.id,
            "email": current_user.email,
            "role": current_user.role,
            "full_name": current_user.profile.full_name
        }
    }

# ==========================================
# UPDATE USER PROFILE
# ==========================================

@router.put("/profile")
def update_profile(
    profile_data: ProfileUpdate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):

    # Step 1: Get the user's existing profile
    profile = current_user.profile

    if profile is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Profile not found"
        )

    # Step 2: Get only the fields sent by the user
    update_data = profile_data.model_dump(
        exclude_unset=True
    )

    if not update_data:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="No profile information provided"
        )

    # Step 3: Update the profile fields
    for field, value in update_data.items():
        setattr(profile, field, value)

    # Step 4: Save changes in the database
    try:
        db.commit()
        db.refresh(profile)

    except Exception:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Profile update failed"
        )

    # Step 5: Return updated profile
    return {
        "message": "Profile updated successfully",
        "profile": {
            "full_name": profile.full_name,
            "bio": profile.bio,
            "education": profile.education,
            "college": profile.college,
            "profile_picture": profile.profile_picture
        }
    }

# ==========================================
# GET USER PROFILE
# ==========================================

@router.get("/profile")
def get_profile(
    current_user: User = Depends(get_current_user)
):

    profile = current_user.profile

    if profile is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Profile not found"
        )

    return {
        "message": "Profile retrieved successfully",
        "profile": {
            "full_name": profile.full_name,
            "bio": profile.bio,
            "education": profile.education,
            "college": profile.college,
            "profile_picture": profile.profile_picture
        }
    }

# ==========================================
# ADD SKILL TO MENTOR PROFILE
# ==========================================

@router.post("/skills")
def add_mentor_skill(
    skill_data: SkillCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):

    # Step 1: Only mentors can add skills
    if current_user.role != "mentor":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only mentors can add skills"
        )

    # Step 2: Clean the skill name
    skill_name = skill_data.name.strip()

    if not skill_name:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Skill name cannot be empty"
        )

    # Step 3: Check whether the skill already exists
    skill = db.query(Skill).filter(
        Skill.name.ilike(skill_name)
    ).first()

    try:
        # Step 4: Create the skill if it doesn't exist
        if skill is None:
            skill = Skill(name=skill_name)
            db.add(skill)
            db.flush()

        # Step 5: Check whether mentor already has this skill
        existing_assignment = db.query(MentorSkill).filter(
            MentorSkill.mentor_id == current_user.id,
            MentorSkill.skill_id == skill.id
        ).first()

        if existing_assignment:
            return {
                "message": "You already have this skill",
                "skill": {
                    "id": skill.id,
                    "name": skill.name
                }
            }

        # Step 6: Assign skill to mentor
        assignment = MentorSkill(
            mentor_id=current_user.id,
            skill_id=skill.id
        )

        db.add(assignment)
        db.commit()
        db.refresh(skill)

    except Exception:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Unable to add skill"
        )

    return {
        "message": "Skill added successfully",
        "skill": {
            "id": skill.id,
            "name": skill.name
        }
    }

@router.get("/skills")
def get_my_skills(
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user)
):
    if current_user.role != "mentor":
        raise HTTPException(
            status_code=403,
            detail="Only mentors can view their skills"
        )

    skills = (
        db.query(models.Skill)
        .join(models.MentorSkill, models.Skill.id == models.MentorSkill.skill_id)
        .filter(models.MentorSkill.mentor_id == current_user.id)
        .all()
    )

    return skills

@router.get("/mentors")
def get_all_mentors(
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user)
):
    results = (
        db.query(models.User, models.Profile, models.Skill)
        .join(
            models.Profile,
            models.Profile.user_id == models.User.id
        )
        .outerjoin(
            models.MentorSkill,
            models.MentorSkill.mentor_id == models.User.id
        )
        .outerjoin(
            models.Skill,
            models.Skill.id == models.MentorSkill.skill_id
        )
        .filter(
            models.User.role == "mentor",
            models.User.is_active == True
        )
        .all()
    )

    mentors = {}

    for user, profile, skill in results:

        if user.id not in mentors:
            mentors[user.id] = {
                "id": user.id,
                "email": user.email,
                "full_name": profile.full_name,
                "bio": profile.bio,
                "education": profile.education,
                "college": profile.college,
                "skills": []
            }

        if skill:
            mentors[user.id]["skills"].append(skill.name)

    return list(mentors.values())

# ==========================================
# CREATE MENTORSHIP SESSION
# ==========================================

@router.post("/sessions")
def create_session(
    session_data: SessionCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    # Only students can book sessions
    if current_user.role != "student":
        raise HTTPException(
            status_code=403,
            detail="Only students can book sessions"
        )
    # Validate session date and time
    if session_data.scheduled_at.tzinfo is None:
        raise HTTPException(
            status_code=400,
            detail="Please provide a valid timezone-aware session date and time"
        )

    if session_data.scheduled_at <= datetime.now(timezone.utc):
        raise HTTPException(
            status_code=400,
            detail="You cannot book a session in the past"
        )

    # Find the selected mentor
    mentor = db.query(User).filter(
        User.id == session_data.mentor_id,
        User.role == "mentor",
        User.is_active == True
    ).first()

    if not mentor:
        raise HTTPException(
            status_code=404,
            detail="Mentor not found"
        )

    # Prevent booking a session with yourself
    if current_user.id == mentor.id:
        raise HTTPException(
            status_code=400,
            detail="You cannot book a session with yourself"
        )

    # Create the session
    new_session = models.MentorshipSession(
        mentor_id=mentor.id,
        student_id=current_user.id,
        title=session_data.title,
        description=session_data.description,
        scheduled_at=session_data.scheduled_at,
        status="pending"
    )

    db.add(new_session)
    db.commit()
    db.refresh(new_session)

    return {
        "message": "Session booked successfully",
        "session": {
            "id": new_session.id,
            "mentor_id": new_session.mentor_id,
            "student_id": new_session.student_id,
            "title": new_session.title,
            "description": new_session.description,
            "scheduled_at": new_session.scheduled_at,
            "status": new_session.status
        }
    }

@router.get("/sessions")
def get_sessions(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    if current_user.role == "student":
        sessions = db.query(models.MentorshipSession).filter(
            models.MentorshipSession.student_id == current_user.id
        ).all()

    elif current_user.role == "mentor":
        sessions = db.query(models.MentorshipSession).filter(
            models.MentorshipSession.mentor_id == current_user.id
        ).all()

    else:
        raise HTTPException(
            status_code=403,
            detail="You are not authorized to view sessions"
        )

    return sessions

@router.get("/sessions/{session_id}/join")
def join_session(
    session_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    # Find the requested session
    session = db.query(models.MentorshipSession).filter(
        models.MentorshipSession.id == session_id
    ).first()

    if not session:
        raise HTTPException(
            status_code=404,
            detail="Session not found"
        )

    # Check whether the current user is the student or mentor
    if current_user.id not in [session.student_id, session.mentor_id]:
        raise HTTPException(
            status_code=403,
            detail="You are not a participant of this session"
        )

    # Check whether the mentor accepted the session
    if session.status != "accepted":
        raise HTTPException(
            status_code=400,
            detail="Your session has not been accepted yet"
        )

    # Check session timing (40 minutes)
    now = datetime.now(timezone.utc)
    start_time = session.scheduled_at
    end_time = start_time + timedelta(minutes=40)

    if now < start_time:
        raise HTTPException(
            status_code=400,
            detail="Your session has not started yet"
        )

    if now >= end_time:
        raise HTTPException(
            status_code=400,
            detail="Your session has expired"
        )

    return {
        "message": "You can join the session",
        "session_id": session.id,
        "room_id": f"session-{session.id}",
        "start_time": start_time,
        "end_time": end_time,
        "duration_minutes": 40
    }

@router.get("/mentor/sessions")
def get_mentor_sessions(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    if current_user.role != "mentor":
        raise HTTPException(
            status_code=403,
            detail="Only mentors can view their sessions"
        )

    sessions = db.query(models.MentorshipSession).filter(
        models.MentorshipSession.mentor_id == current_user.id
    ).order_by(
        models.MentorshipSession.scheduled_at.desc()
    ).all()

    return [
        {
            "id": session.id,
            "mentor_id": session.mentor_id,
            "student_id": session.student_id,
            "title": session.title,
            "description": session.description,
            "scheduled_at": session.scheduled_at,
            "status": session.status
        }
        for session in sessions
    ]

@router.patch("/mentor/sessions/{session_id}/status")
def update_session_status(
    session_id: int,
    new_status: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    if current_user.role != "mentor":
        raise HTTPException(
            status_code=403,
            detail="Only mentors can update session status"
        )

    if new_status not in ["accepted", "rejected"]:
        raise HTTPException(
            status_code=400,
            detail="Status must be accepted or rejected"
        )

    session = db.query(models.MentorshipSession).filter(
        models.MentorshipSession.id == session_id,
        models.MentorshipSession.mentor_id == current_user.id
    ).first()

    if not session:
        raise HTTPException(
            status_code=404,
            detail="Session not found"
        )

    if session.status != "pending":
        raise HTTPException(
            status_code=400,
            detail="Only pending sessions can be updated"
        )

    session.status = new_status
    if new_status == "accepted":
        db.add(Message(session_id=session.id, sender_id=current_user.id,
                       content="[System] Session accepted by the mentor."))
    db.commit()
    db.refresh(session)

    return {
        "message": f"Session {new_status} successfully",
        "session_id": session.id,
        "status": session.status
    }
# ==========================================
# SESSION CHAT APIs
# ==========================================

@router.post(
    "/sessions/{session_id}/messages",
    response_model=MessageResponse
)
def send_message(
    session_id: int,
    message_data: MessageCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):

    # Find the session
    mentorship_session = db.query(models.MentorshipSession).filter(
        models.MentorshipSession.id == session_id
    ).first()

    if not mentorship_session:
        raise HTTPException(
            status_code=404,
            detail="Session not found"
        )

    # Only the assigned student or mentor can send messages
    if current_user.id not in [
        mentorship_session.student_id,
        mentorship_session.mentor_id
    ]:
        raise HTTPException(
            status_code=403,
            detail="You are not allowed to access this chat"
        )

    # Chat is available only for accepted sessions
    if mentorship_session.status != "accepted":
        raise HTTPException(
            status_code=400,
            detail="Chat is available only for accepted sessions"
        )

    if not message_data.content.strip():
        raise HTTPException(
            status_code=400,
            detail="Message cannot be empty"
        )

    new_message = Message(
        session_id=session_id,
        sender_id=current_user.id,
        content=message_data.content.strip()
    )

    db.add(new_message)
    db.commit()
    db.refresh(new_message)

    return new_message


@router.get(
    "/sessions/{session_id}/messages",
    response_model=list[MessageResponse]
)
def get_session_messages(
    session_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):

    # Find the session
    mentorship_session = db.query(models.MentorshipSession).filter(
        models.MentorshipSession.id == session_id
    ).first()

    if not mentorship_session:
        raise HTTPException(
            status_code=404,
            detail="Session not found"
        )

    # Only the assigned student or mentor can view messages
    if current_user.id not in [
        mentorship_session.student_id,
        mentorship_session.mentor_id
    ]:
        raise HTTPException(
            status_code=403,
            detail="You are not allowed to access this chat"
        )

    # Chat is available only for accepted sessions
    if mentorship_session.status != "accepted":
        raise HTTPException(
            status_code=400,
            detail="Chat is available only for accepted sessions"
        )

    messages = db.query(Message).filter(
        Message.session_id == session_id
    ).order_by(Message.sent_at.asc()).all()

    return messages

# ==========================================
# SAVED CODE
# ==========================================

def own_session(session_id: int, user: User, db: Session):
    s = db.get(models.MentorshipSession, session_id)
    if not s or user.id not in (s.student_id, s.mentor_id):
        raise HTTPException(status_code=404, detail="Session not found")


@router.get("/sessions/{session_id}/code")
def load_code(session_id: int, db: Session = Depends(get_db),
              current_user: User = Depends(get_current_user)):
    own_session(session_id, current_user, db)
    saved = db.get(models.CodeSnapshot, session_id)
    return {"code": saved.code if saved else ""}


@router.put("/sessions/{session_id}/code")
def save_code(session_id: int, data: CodeSave, db: Session = Depends(get_db),
              current_user: User = Depends(get_current_user)):
    own_session(session_id, current_user, db)
    db.merge(models.CodeSnapshot(session_id=session_id, code=data.code))
    db.commit()
    return {"saved": True}
