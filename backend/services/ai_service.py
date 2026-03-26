from __future__ import annotations

import json
import os
import re
from typing import Any, Dict, List

from openai import AsyncOpenAI


class AIService:
    def __init__(self) -> None:
        api_key = os.getenv("OPENAI_API_KEY", "").strip()
        self.model = os.getenv("OPENAI_MODEL", "gpt-4o-mini")
        self.client = AsyncOpenAI(api_key=api_key) if api_key else None

    @property
    def has_openai(self) -> bool:
        return self.client is not None

    async def analyze_profile(self, profile: Dict[str, Any]) -> Dict[str, List[str]]:
        prompt = (
            "You are an expert career advisor. Analyze the following student profile. "
            "Return strengths, weaknesses, suggested job roles, and improvements in JSON format."
        )
        if self.has_openai:
            try:
                parsed = await self._call_openai_json(prompt=prompt, payload=profile)
                return {
                    "strengths": parsed.get("strengths", []),
                    "weaknesses": parsed.get("weaknesses", []),
                    "suggested_roles": parsed.get("suggested_roles", [])[:3],
                    "improvement_tips": parsed.get("improvement_tips", []),
                }
            except Exception:
                pass

        return self._mock_analyze_profile(profile)

    async def enhance_resume(self, content: str) -> str:
        prompt = (
            "Rewrite this resume content using strong action verbs, quantified impact, "
            "and ATS-friendly keywords."
        )
        if self.has_openai:
            try:
                return await self._call_openai_text(prompt=prompt, payload={"content": content})
            except Exception:
                pass

        return self._mock_enhance_resume(content)

    async def optimize_for_job(self, resume_content: str, job_description: str) -> str:
        prompt = (
            "Optimize this resume for the given job description. Match keywords, "
            "highlight relevant skills, and remove irrelevant content."
        )
        if self.has_openai:
            try:
                return await self._call_openai_text(
                    prompt=prompt,
                    payload={
                        "resume_content": resume_content,
                        "job_description": job_description,
                    },
                )
            except Exception:
                pass

        return self._mock_optimize_for_job(resume_content, job_description)

    async def generate_resume(self, profile: Dict[str, Any]) -> str:
        prompt = (
            "Generate a professional one-page ATS-optimized resume in markdown using this exact section order: "
            "header contact block, CAREER OBJECTIVE, EDUCATION (markdown table), TECHNICAL SKILLS, "
            "TOOLS & TECHNOLOGIES, PROJECTS, EXPERIENCE, CERTIFICATION, EXTRA CURRICULAR ACTIVITIES, DECLARATION. "
            "Use concise bullet points and strong action language."
        )
        if self.has_openai:
            try:
                return await self._call_openai_text(prompt=prompt, payload=profile)
            except Exception:
                pass

        return self._mock_generate_resume(profile)

    @staticmethod
    def calculate_resume_score(content: str) -> Dict[str, Any]:
        score = 30
        feedback: List[str] = []

        if len(content) > 400:
            score += 20
        else:
            feedback.append("Add more project and impact details to increase depth.")

        action_verb_count = len(
            re.findall(
                r"\\b(built|designed|led|implemented|optimized|improved|developed|delivered|reduced|increased)\\b",
                content.lower(),
            )
        )
        if action_verb_count >= 5:
            score += 20
        else:
            feedback.append("Use stronger action verbs to improve readability and impact.")

        metric_count = len(re.findall(r"\\b\\d+%|\\b\\d+\\s*(users|clients|ms|hours|days|x)\\b", content.lower()))
        if metric_count >= 2:
            score += 20
        else:
            feedback.append("Add measurable outcomes (percentages, counts, or time saved).")

        keyword_hits = len(
            re.findall(r"\\b(api|python|react|fastapi|sql|mongodb|aws|docker|testing)\\b", content.lower())
        )
        if keyword_hits >= 4:
            score += 10
        else:
            feedback.append("Include more role-relevant technical keywords for ATS ranking.")

        score = min(score, 100)
        if not feedback:
            feedback.append("Excellent baseline for ATS and recruiter review.")

        return {"score": score, "feedback": feedback}

    @staticmethod
    def skill_gap_analysis(resume_content: str, job_description: str) -> Dict[str, Any]:
        def tokenize(text: str) -> set[str]:
            return {word for word in re.findall(r"[a-zA-Z][a-zA-Z0-9+#.-]{1,}", text.lower())}

        resume_words = tokenize(resume_content)
        jd_words = tokenize(job_description)

        stop_words = {
            "with",
            "and",
            "the",
            "for",
            "from",
            "that",
            "this",
            "are",
            "you",
            "our",
            "will",
            "have",
            "your",
            "all",
        }

        jd_keywords = sorted([w for w in jd_words if w not in stop_words and len(w) > 2])
        matched = sorted([w for w in jd_keywords if w in resume_words])
        missing = sorted([w for w in jd_keywords if w not in resume_words])

        coverage = 0.0
        if jd_keywords:
            coverage = round((len(matched) / len(jd_keywords)) * 100, 2)

        return {
            "matched_keywords": matched[:30],
            "missing_keywords": missing[:30],
            "coverage_percent": coverage,
        }

    async def _call_openai_json(self, prompt: str, payload: Dict[str, Any]) -> Dict[str, Any]:
        if self.client is None:
            raise RuntimeError("OpenAI client is not configured")

        response = await self.client.chat.completions.create(
            model=self.model,
            messages=[
                {"role": "system", "content": "Return only valid JSON."},
                {"role": "user", "content": f"{prompt}\\n\\nProfile: {json.dumps(payload)}"},
            ],
            response_format={"type": "json_object"},
            temperature=0.3,
        )
        content = response.choices[0].message.content or "{}"
        return self._extract_json(content)

    async def _call_openai_text(self, prompt: str, payload: Dict[str, Any]) -> str:
        if self.client is None:
            raise RuntimeError("OpenAI client is not configured")

        response = await self.client.chat.completions.create(
            model=self.model,
            messages=[
                {"role": "system", "content": "Respond with polished professional resume content."},
                {"role": "user", "content": f"{prompt}\\n\\nInput: {json.dumps(payload)}"},
            ],
            temperature=0.5,
        )
        return (response.choices[0].message.content or "").strip()

    @staticmethod
    def _extract_json(raw: str) -> Dict[str, Any]:
        raw = raw.strip()
        try:
            return json.loads(raw)
        except json.JSONDecodeError:
            match = re.search(r"\\{[\\s\\S]*\\}", raw)
            if not match:
                return {}
            try:
                return json.loads(match.group(0))
            except json.JSONDecodeError:
                return {}

    @staticmethod
    def _mock_analyze_profile(profile: Dict[str, Any]) -> Dict[str, List[str]]:
        skills = profile.get("skills", [])
        projects = profile.get("projects", [])
        interests = profile.get("career_interests", "")

        strengths = [
            f"Strong technical baseline in {', '.join(skills[:3])}." if skills else "Good foundational technical exposure.",
            "Hands-on project experience demonstrates execution skills." if projects else "Motivated learning profile.",
            "Career interests are clearly defined, which helps role targeting.",
        ]

        weaknesses = [
            "Resume impact statements can include more measurable outcomes.",
            "Project descriptions should highlight business value and ownership.",
        ]

        role_map = {
            "data": "Data Analyst",
            "frontend": "Frontend Developer",
            "backend": "Backend Developer",
            "ai": "AI Engineer",
            "ml": "Machine Learning Engineer",
            "full": "Full Stack Developer",
        }

        suggested_roles = [
            title for key, title in role_map.items() if key in interests.lower()
        ]
        if not suggested_roles:
            suggested_roles = ["Software Engineer", "Backend Developer", "Full Stack Developer"]

        tips = [
            "Add quantified project outcomes (for example, reduced API latency by 30%).",
            "Tailor each resume version to the specific job description keywords.",
            "Use concise bullet points starting with action verbs.",
        ]

        return {
            "strengths": strengths,
            "weaknesses": weaknesses,
            "suggested_roles": suggested_roles[:3],
            "improvement_tips": tips,
        }

    @staticmethod
    def _mock_enhance_resume(content: str) -> str:
        return (
            "Enhanced Resume Content (Mock Mode)\\n\\n"
            "- Spearheaded feature delivery using modern frameworks, improving user engagement by 25%.\\n"
            "- Built scalable backend APIs with robust validation and error handling for production workloads.\\n"
            "- Collaborated cross-functionally to ship high-quality releases with measurable business impact.\\n\\n"
            f"Original Input Snapshot:\\n{content[:500]}"
        )

    @staticmethod
    def _mock_optimize_for_job(resume_content: str, job_description: str) -> str:
        return (
            "Job-Optimized Resume (Mock Mode)\\n\\n"
            "- Prioritized job-specific keywords from the target description.\\n"
            "- Highlighted the most relevant skills and project achievements.\\n"
            "- Removed less relevant details to improve ATS match quality.\\n\\n"
            "Target Job Description Snapshot:\\n"
            f"{job_description[:400]}\\n\\n"
            "Resume Snapshot:\\n"
            f"{resume_content[:400]}"
        )

    @staticmethod
    def _mock_generate_resume(profile: Dict[str, Any]) -> str:
        name = profile.get("name", "Candidate")
        email = profile.get("email", "")
        phone = profile.get("phone", "Not provided")
        github = profile.get("github", "Not provided")
        linkedin = profile.get("linkedin", "Not provided")
        skills = profile.get("skills", [])
        tools = profile.get("tools_technologies", [])
        projects = profile.get("projects", [])
        experience = profile.get("experience", [])
        education = profile.get("education", [])
        certifications = profile.get("certifications", [])
        activities = profile.get("extracurricular_activities", [])
        interests = profile.get("career_interests", "")
        declaration = profile.get(
            "declaration",
            "I hereby declare that the information provided above is true and correct to the best of my knowledge.",
        )

        project_lines = []
        for project in projects[:3]:
            project_lines.append(f"- **{project.get('title', 'Project')}**")
            project_lines.append(f"  - {project.get('description', '')}")

        exp_lines = []
        for item in experience[:3]:
            duration = f" ({item.get('duration')})" if item.get("duration") else ""
            exp_lines.append(f"- **{item.get('role', 'Role')}**, {item.get('company', 'Company')}{duration}")
            exp_lines.append(f"  - {item.get('description', '')}")

        education_rows = []
        for edu in education[:5]:
            education_rows.append(
                f"| {edu.get('degree_school', '')} | {edu.get('institution', '')} | {edu.get('score', '')} | {edu.get('year', '')} |"
            )

        if not education_rows:
            education_rows.append(
                f"| {profile.get('degree', 'Degree details')} | Add institution | Add score | Add year |"
            )
        education_section = "\n".join(education_rows)

        projects_section = "\n".join(project_lines) if project_lines else "- Add project details"
        experience_section = (
            "\n".join(exp_lines) if exp_lines else "- Add relevant internship or work experience"
        )
        skills_section = "\n".join([f"- {skill}" for skill in skills]) if skills else "- Add technical skills"
        tools_section = "\n".join([f"- {tool}" for tool in tools]) if tools else "- Add tools and technologies"
        cert_section = (
            "\n".join([f"- {cert}" for cert in certifications]) if certifications else "- Add certifications"
        )
        activities_section = (
            "\n".join([f"- {activity}" for activity in activities])
            if activities
            else "- Add extracurricular activities"
        )

        objective_lines = [
            f"- Motivated candidate targeting roles in {interests or 'software and data-driven engineering domains'}.",
            "- Focused on data-driven solutions, scalable engineering, and measurable impact.",
            "- Eager to contribute to organizational goals while continuously improving technical skills.",
        ]
        objective_section = "\n".join(objective_lines)

        return (
            f"# NAME: {name.upper()}\n\n"
            f"**MOBILE NO:** {phone}  \n"
            f"**E-Mail:** {email}  \n"
            f"**GITHUB:** {github}  \n"
            f"**LINKED IN:** {linkedin}\n\n"
            "---\n\n"
            "## CAREER OBJECTIVE\n"
            f"{objective_section}\n\n"
            "## EDUCATION\n"
            "| DEGREE/SCHOOL | UNIVERSITY/SCHOOL NAME | CGPA/PERCENTAGE | YEAR |\n"
            "|---|---|---|---|\n"
            f"{education_section}\n\n"
            "## TECHNICAL SKILLS\n"
            f"{skills_section}\n\n"
            "## TOOLS & TECHNOLOGIES\n"
            f"{tools_section}\n\n"
            "## PROJECTS\n"
            f"{projects_section}\n\n"
            "## EXPERIENCE\n"
            f"{experience_section}\n\n"
            "## CERTIFICATION\n"
            f"{cert_section}\n\n"
            "## EXTRA CURRICULAR ACTIVITIES\n"
            f"{activities_section}\n\n"
            "## DECLARATION\n"
            f"{declaration}\n"
        )
