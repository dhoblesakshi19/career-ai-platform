from fastapi import FastAPI, UploadFile, File, Form
from pypdf import PdfReader
from openai import OpenAI
import io
import json
import os
from dotenv import load_dotenv

load_dotenv()

app = FastAPI()
api_key = os.getenv("OPENAI_API_KEY")
client = OpenAI(api_key=api_key) if api_key else None

COMMON_SKILLS = [
    "java", "spring", "spring boot", "python", "fastapi", "react",
    "javascript", "typescript", "sql", "postgresql", "mysql", "mongodb",
    "docker", "git", "rest", "api", "aws", "azure", "html", "css", "tailwind"
]

def local_fallback_analysis(resume_text: str, job_description: str) -> dict:
    jd_lower = job_description.lower()
    resume_lower = resume_text.lower()

    required = [s for s in COMMON_SKILLS if s in jd_lower]
    matched = [s for s in required if s in resume_lower]
    missing = [s for s in required if s not in resume_lower]

    score = int((len(matched) / len(required)) * 100) if required else 70

    bullet_improvements = [
        f"Quantify the impact of your projects using metrics (e.g., latency reduction, users served, or test coverage)."
    ]
    if missing:
        bullet_improvements.append(
            f"Add concrete project experience or coursework highlighting: {', '.join(missing[:4])}."
        )
    else:
        bullet_improvements.append(
            "Tailor your top summary and bullet points to mirror the exact phrasing in the job description."
        )

    interview_questions = [
        f"Can you walk me through a project where you used {matched[0].title()}?" if matched else "Walk me through your most challenging full-stack project.",
        "How do you design REST APIs and handle errors between the frontend and backend?",
        "How would you optimize a slow SQL query in PostgreSQL?",
        f"How would you get up to speed quickly with {missing[0].title()}?" if missing else "How do you approach debugging production issues?",
        "Tell me about a time you collaborated with a team using Git and Agile workflows."
    ]

    return {
        "ats_score": score,
        "missing_skills": missing,
        "bullet_improvements": bullet_improvements,
        "interview_questions": interview_questions,
        "mode": "local_fallback"
    }

@app.get("/")
def health_check():
    return {"status": "Python AI Service is running"}

@app.post("/analyze")
async def analyze_resume(
    resume: UploadFile = File(...),
    job_description: str = Form(...)
):
    pdf_bytes = await resume.read()
    reader = PdfReader(io.BytesIO(pdf_bytes))
    resume_text = "".join(page.extract_text() or "" for page in reader.pages)

    prompt = f"""
    Compare this Resume against the Job Description.
    Return ONLY valid JSON with these exact keys:
- "ats_score": integer (0 to 100)
- "missing_skills": list of strings
- "bullet_improvements": list of strings
- "interview_questions": list of 5 strings

    Resume:
    {resume_text}

    Job Description:
    {job_description}
    """

    try:
        response = client.chat.completions.create(
            model="gpt-4o-mini",
            messages=[{"role": "user", "content": prompt}],
            response_format={"type": "json_object"}
        )
        return json.loads(response.choices[0].message.content)
    except Exception as e:
        print(f"OpenAI call failed ({e}); using local fallback analysis.")
        return local_fallback_analysis(resume_text, job_description)