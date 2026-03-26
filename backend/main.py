from __future__ import annotations

import os

from dotenv import load_dotenv
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from routes.resume_routes import router as resume_router

load_dotenv()

app = FastAPI(
    title="AI Auto Resume Builder API",
    description="Backend APIs for AI-powered resume analysis and generation",
    version="1.0.0",
)

allowed_origin = os.getenv("APP_ORIGIN", "http://localhost:3000")

app.add_middleware(
    CORSMiddleware,
    allow_origins=[allowed_origin],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/")
async def health() -> dict[str, str]:
    return {"status": "ok", "message": "AI Auto Resume Builder API is running"}


app.include_router(resume_router)
