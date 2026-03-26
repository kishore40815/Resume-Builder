from __future__ import annotations

from typing import Any, Dict

from fastapi import APIRouter, HTTPException

from models import (
    AnalyzeProfileResponse,
    EnhanceResumeRequest,
    EnhanceResumeResponse,
    GenerateResumeRequest,
    GenerateResumeResponse,
    OptimizeForJobRequest,
    OptimizeForJobResponse,
    ResumeScoreResponse,
    SkillGapResponse,
    UserProfile,
)
from services.ai_service import AIService
from services.storage_service import StorageService

router = APIRouter(tags=["resume"])
ai_service = AIService()
storage_service = StorageService()


@router.post("/analyze-profile", response_model=AnalyzeProfileResponse)
async def analyze_profile(profile: UserProfile) -> AnalyzeProfileResponse:
    try:
        profile_data: Dict[str, Any] = profile.model_dump()
        await storage_service.save_profile(profile_data)
        result = await ai_service.analyze_profile(profile_data)
        return AnalyzeProfileResponse(**result)
    except Exception as exc:
        raise HTTPException(status_code=500, detail=f"Failed to analyze profile: {exc}") from exc


@router.post("/enhance-resume", response_model=EnhanceResumeResponse)
async def enhance_resume(payload: EnhanceResumeRequest) -> EnhanceResumeResponse:
    try:
        enhanced = await ai_service.enhance_resume(payload.content)
        return EnhanceResumeResponse(enhanced_content=enhanced)
    except Exception as exc:
        raise HTTPException(status_code=500, detail=f"Failed to enhance resume: {exc}") from exc


@router.post("/optimize-for-job", response_model=OptimizeForJobResponse)
async def optimize_for_job(payload: OptimizeForJobRequest) -> OptimizeForJobResponse:
    try:
        optimized = await ai_service.optimize_for_job(
            resume_content=payload.resume_content,
            job_description=payload.job_description,
        )
        return OptimizeForJobResponse(optimized_content=optimized)
    except Exception as exc:
        raise HTTPException(status_code=500, detail=f"Failed to optimize resume: {exc}") from exc


@router.post("/generate-resume", response_model=GenerateResumeResponse)
async def generate_resume(payload: GenerateResumeRequest) -> GenerateResumeResponse:
    try:
        resume_markdown = await ai_service.generate_resume(payload.profile.model_dump())
        return GenerateResumeResponse(resume_markdown=resume_markdown)
    except Exception as exc:
        raise HTTPException(status_code=500, detail=f"Failed to generate resume: {exc}") from exc


@router.post("/resume-score", response_model=ResumeScoreResponse)
async def resume_score(payload: EnhanceResumeRequest) -> ResumeScoreResponse:
    try:
        result = ai_service.calculate_resume_score(payload.content)
        return ResumeScoreResponse(**result)
    except Exception as exc:
        raise HTTPException(status_code=500, detail=f"Failed to score resume: {exc}") from exc


@router.post("/skill-gap", response_model=SkillGapResponse)
async def skill_gap(payload: OptimizeForJobRequest) -> SkillGapResponse:
    try:
        result = ai_service.skill_gap_analysis(
            resume_content=payload.resume_content,
            job_description=payload.job_description,
        )
        return SkillGapResponse(**result)
    except Exception as exc:
        raise HTTPException(status_code=500, detail=f"Failed to compute skill gap: {exc}") from exc
