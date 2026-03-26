# AI Auto Resume Builder

Production-ready full-stack app to analyze profiles, generate ATS-focused resumes, optimize for job descriptions, and export as PDF.

## Tech Stack

- Frontend: React + Tailwind CSS
- Backend: FastAPI (Python)
- AI: OpenAI API with automatic mock fallback
- Database: MongoDB (optional), in-memory fallback by default

## Project Structure

- backend/main.py
- backend/routes/resume_routes.py
- backend/services/ai_service.py
- backend/services/storage_service.py
- frontend/src/App.js
- frontend/src/pages/

## Backend Setup

1. Open terminal in `backend`
2. Create virtual environment and install dependencies:

```bash
python -m venv .venv
.venv\\Scripts\\activate
pip install -r requirements.txt
```

3. Configure environment:

```bash
copy .env.example .env
```

4. Run server:

```bash
uvicorn main:app --reload
```

Backend runs at http://localhost:8000

## Frontend Setup

1. Open terminal in `frontend`
2. Install packages:

```bash
npm install
```

3. Configure environment:

```bash
copy .env.example .env
```

4. Start app:

```bash
npm start
```

Frontend runs at http://localhost:3000

## API Endpoints

- POST /analyze-profile
- POST /enhance-resume
- POST /optimize-for-job
- POST /generate-resume
- POST /resume-score
- POST /skill-gap

## Notes

- If `OPENAI_API_KEY` is not set, backend returns realistic mock AI responses.
- Sample backend input payload is available in `backend/sample_test_data.json`.
