const API_BASE = process.env.REACT_APP_API_BASE_URL || "http://localhost:8000";

async function request(path, options = {}) {
  const response = await fetch(`${API_BASE}${path}`, {
    headers: {
      "Content-Type": "application/json",
      ...(options.headers || {}),
    },
    ...options,
  });

  if (!response.ok) {
    let errorText = "Request failed";
    try {
      const errorData = await response.json();
      errorText = errorData.detail || errorText;
    } catch {
      errorText = await response.text();
    }
    throw new Error(errorText || "Request failed");
  }

  return response.json();
}

export const api = {
  analyzeProfile: (profile) =>
    request("/analyze-profile", {
      method: "POST",
      body: JSON.stringify(profile),
    }),
  enhanceResume: (content) =>
    request("/enhance-resume", {
      method: "POST",
      body: JSON.stringify({ content }),
    }),
  optimizeForJob: (resumeContent, jobDescription) =>
    request("/optimize-for-job", {
      method: "POST",
      body: JSON.stringify({
        resume_content: resumeContent,
        job_description: jobDescription,
      }),
    }),
  generateResume: (profile) =>
    request("/generate-resume", {
      method: "POST",
      body: JSON.stringify({ profile }),
    }),
  resumeScore: (content) =>
    request("/resume-score", {
      method: "POST",
      body: JSON.stringify({ content }),
    }),
  skillGap: (resumeContent, jobDescription) =>
    request("/skill-gap", {
      method: "POST",
      body: JSON.stringify({
        resume_content: resumeContent,
        job_description: jobDescription,
      }),
    }),
};
