from __future__ import annotations

from typing import List, Optional

from pydantic import BaseModel, EmailStr, Field, field_validator


class ProjectItem(BaseModel):
    title: str = Field(..., min_length=2, max_length=120)
    description: str = Field(..., min_length=10, max_length=1200)


class ExperienceItem(BaseModel):
    role: str = Field(..., min_length=2, max_length=120)
    company: str = Field(..., min_length=2, max_length=120)
    duration: Optional[str] = Field(default=None, max_length=80)
    description: str = Field(..., min_length=10, max_length=1200)


class EducationItem(BaseModel):
    degree_school: str = Field(..., min_length=2, max_length=160)
    institution: str = Field(..., min_length=2, max_length=160)
    score: str = Field(..., min_length=1, max_length=40)
    year: str = Field(..., min_length=2, max_length=40)


class UserProfile(BaseModel):
    name: str = Field(..., min_length=2, max_length=120)
    email: EmailStr
    phone: Optional[str] = Field(default=None, max_length=40)
    photo_data_url: Optional[str] = Field(default=None, max_length=2000000)
    github: Optional[str] = Field(default=None, max_length=180)
    linkedin: Optional[str] = Field(default=None, max_length=180)
    degree: Optional[str] = Field(default=None, max_length=160)
    education: List[EducationItem] = Field(default_factory=list)
    skills: List[str] = Field(..., min_length=1)
    tools_technologies: List[str] = Field(default_factory=list)
    projects: List[ProjectItem] = Field(..., min_length=1)
    experience: List[ExperienceItem] = Field(default_factory=list)
    certifications: List[str] = Field(default_factory=list)
    extracurricular_activities: List[str] = Field(default_factory=list)
    career_interests: str = Field(..., min_length=4, max_length=400)
    declaration: Optional[str] = Field(default=None, max_length=500)

    @field_validator("skills")
    @classmethod
    def normalize_skills(cls, value: List[str]) -> List[str]:
        cleaned = [item.strip() for item in value if item.strip()]
        if not cleaned:
            raise ValueError("At least one skill is required")
        return cleaned

    @field_validator("tools_technologies", "certifications", "extracurricular_activities")
    @classmethod
    def normalize_optional_lists(cls, value: List[str]) -> List[str]:
        return [item.strip() for item in value if item.strip()]


class AnalyzeProfileResponse(BaseModel):
    strengths: List[str]
    weaknesses: List[str]
    suggested_roles: List[str]
    improvement_tips: List[str]


class EnhanceResumeRequest(BaseModel):
    content: str = Field(..., min_length=20, max_length=10000)


class EnhanceResumeResponse(BaseModel):
    enhanced_content: str


class OptimizeForJobRequest(BaseModel):
    resume_content: str = Field(..., min_length=20, max_length=15000)
    job_description: str = Field(..., min_length=20, max_length=10000)


class OptimizeForJobResponse(BaseModel):
    optimized_content: str


class GenerateResumeRequest(BaseModel):
    profile: UserProfile


class GenerateResumeResponse(BaseModel):
    resume_markdown: str


class ResumeScoreResponse(BaseModel):
    score: int = Field(..., ge=0, le=100)
    feedback: List[str]


class SkillGapResponse(BaseModel):
    matched_keywords: List[str]
    missing_keywords: List[str]
    coverage_percent: float = Field(..., ge=0, le=100)
