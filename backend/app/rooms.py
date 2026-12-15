"""Live connections: who may enter a session, and video-call signaling."""
from datetime import datetime, timedelta, timezone
from urllib.parse import parse_qs

from fastapi import APIRouter, WebSocket, WebSocketDisconnect

from app.database import SessionLocal
from app.models import MentorshipSession, User
from app.security import decode_access_token

router = APIRouter()
rooms: dict[int, dict[int, WebSocket]] = {}  # session_id -> {user_id: socket}


def allowed_user(token: str, session_id: int):
    """Return the user id if this person may be in the session now, else None."""
    user_id = decode_access_token(token)
    if user_id is None:
        return None
    with SessionLocal() as db:
        s = db.get(MentorshipSession, session_id)
        user = db.get(User, user_id)

        if not user or not user.is_active:
            return None
        if not s or s.status != "accepted" or user_id not in (s.student_id, s.mentor_id):
            return None
        now = datetime.now(timezone.utc)
        if not s.scheduled_at <= now < s.scheduled_at + timedelta(minutes=40):
            return None
    return user_id


def reject_editor(_message, scope) -> bool:
    """Used by the code editor server. Returning True refuses the connection."""
    try:
        session_id = int(scope["path"].rsplit("session-", 1)[1])
        token = parse_qs(scope["query_string"].decode())["token"][0]
    except (IndexError, KeyError, ValueError):
        return True
    return allowed_user(token, session_id) is None


@router.websocket("/ws/signal/{session_id}")
async def signal(ws: WebSocket, session_id: int, token: str):
    """Passes WebRTC setup messages between the two people. No video goes through here."""
    user_id = allowed_user(token, session_id)
    if user_id is None:
        await ws.close(code=1008)
        return
    await ws.accept()
    room = rooms.setdefault(session_id, {})
    room[user_id] = ws

    async def send_to_other(data: dict):
        for other_id, other in list(room.items()):
            if other_id != user_id:
                try:
                    await other.send_json(data)
                except Exception:
                    room.pop(other_id, None)

    try:
        await send_to_other({"type": "peer-joined"})  # the one already here makes the offer
        while True:
            await send_to_other(await ws.receive_json())
    except WebSocketDisconnect:
        pass
    finally:
        if room.get(user_id) is ws:
            room.pop(user_id)
            await send_to_other({"type": "peer-left"})
