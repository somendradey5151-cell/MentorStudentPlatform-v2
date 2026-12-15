# Run it
Terminal 1: cd backend, venv\Scripts\activate, pip install -r requirements.txt, uvicorn app.main:app --reload
Terminal 2: cd frontend, npm install, npm run dev
Open http://localhost:3000
In backend/.env set ACCESS_TOKEN_EXPIRE_MINUTES=120 (30 would expire during a 40 minute session).

# Test a session
1. Register a mentor in one browser and a student in a private window.
2. Student books a session 1-2 minutes from now. Mentor accepts.
3. Both click "Join session" once the time arrives (open for 40 minutes).

# Where things are
- app/session/[id]/page.tsx : the session screen (editor, video, chat)
- components/CodeEditor.tsx : Yjs shares the text; each change merges, so nobody is overwritten
- components/VideoCall.tsx  : WebRTC; video goes browser to browser
- backend/app/rooms.py      : checks who may join, relays call setup messages
- backend/app/collaboration.py : the editor sync server
- backend/app/auth.py       : accounts, sessions, chat

# Limits
- Editor text is saved every 5 seconds (table code_snapshots).
- Chat refreshes every 5 seconds.
- On some networks video needs a TURN server.
- Not built: deployment (set NEXT_PUBLIC_API_URL and FRONTEND_URL when you do).
