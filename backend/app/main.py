import os
from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app import models
from app.database import engine, Base
from app.auth import router as auth_router
from app.rooms import router as rooms_router

from app.collaboration import (
    websocket_server,
    collaboration_app
)


@asynccontextmanager
async def lifespan(app: FastAPI):
    # Initialize database tables during application startup
    Base.metadata.create_all(bind=engine)

    # Start the collaborative WebSocket server
    async with websocket_server:
        yield


# Create the FastAPI application
app = FastAPI(
    title="Mentor-Student Platform",
    description="A platform connecting students with mentors",
    version="1.0.0",
    lifespan=lifespan
)


# Allow frontend communication
frontend_urls = os.getenv(
    "FRONTEND_URL",
    "http://localhost:3000"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        url.strip()
        for url in frontend_urls.split(",")
        if url.strip()
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# Connect authentication routes
app.include_router(auth_router)
app.include_router(rooms_router)


# Connect collaborative editor WebSocket
app.mount("/ws/editor", collaboration_app)


@app.get("/")
async def home():
    return {
        "message": "Welcome to Mentor-Student Platform!",
        "status": "Backend is running successfully"
    }


@app.get("/health")
async def health_check():
    return {
        "status": "healthy",
        "application": "Mentor-Student Platform"
    }