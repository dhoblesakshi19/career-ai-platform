import { useState } from "react";
import { analyzeResume } from "../api";
import { Upload, Sparkles, Loader2 } from "lucide-react";

export default function ResumeAnalyzer() {
  const [file, setFile] = useState(null);
  const [jobDescription, setJobDescription] = useState("");
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleAnalyze = async (e) => {
    e.preventDefault();
    if (!file || !jobDescription.trim()) {
      setError("Please upload a PDF resume and paste a job description.");
      return;
    }

    setLoading(true);
    setError("");
    setResult(null);

    try {
      const res = await analyzeResume(file, jobDescription);
      const data = typeof res.data === "string" ? JSON.parse(res.data) : res.data;
      setResult(data);
    } catch (err) {
      console.error("Analysis failed:", err);
      setError("Analysis failed. Make sure both Spring Boot (8080) and Python AI service (8000) are running.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-3xl">
      <h2 className="text-2xl font-bold text-slate-800 mb-2">AI Resume Analyzer</h2>
      <p className="text-sm text-slate-500 mb-6">
        Upload your PDF resume and paste a job description to get an ATS match score and missing skills.
      </p>

      <form
        onSubmit={handleAnalyze}
        className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm space-y-5"
      >
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-2">
            Resume (PDF)
          </label>
          <label className="flex items-center justify-center gap-2 border-2 border-dashed border-slate-300 hover:border-indigo-400 rounded-lg p-6 cursor-pointer transition bg-slate-50">
            <Upload className="w-5 h-5 text-indigo-600" />
            <span className="text-sm text-slate-600">
              {file ? file.name : "Click to upload your PDF resume"}
            </span>
            <input
              type="file"
              accept=".pdf"
              className="hidden"
              onChange={(e) => setFile(e.target.files[0])}
            />
          </label>
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-2">
            Job Description
          </label>
          <textarea
            rows={6}
            placeholder="Paste the full job description here..."
            value={jobDescription}
            onChange={(e) => setJobDescription(e.target.value)}
            className="w-full border border-slate-300 rounded-lg p-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>

        {error && (
          <div className="text-sm text-rose-600 bg-rose-50 border border-rose-200 rounded-lg p-3">
            {error}
          </div>
        )}

        <button
          type="submit"
          disabled={loading}
          className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-400 text-white px-5 py-2.5 rounded-lg text-sm font-medium transition"
        >
          {loading ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              Analyzing...
            </>
          ) : (
            <>
              <Sparkles className="w-4 h-4" />
              Analyze Resume
            </>
          )}
        </button>
      </form>

      {result && (
        <div className="mt-6 space-y-5">
          {/* ATS Score Card */}
          <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm flex items-center justify-between">
            <div>
              <h3 className="text-lg font-semibold text-slate-800">ATS Match Score</h3>
              <p className="text-sm text-slate-500 mt-1">
                {result.mode === "local_fallback"
                  ? "Analyzed using local skill-matching mode"
                  : "Analyzed with AI"}
              </p>
            </div>
            <div className="flex items-center justify-center w-20 h-20 rounded-full bg-indigo-50 border-4 border-indigo-600">
              <span className="text-2xl font-bold text-indigo-700">
                {result.ats_score}%
              </span>
            </div>
          </div>

          {/* Missing Skills */}
          <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm">
            <h3 className="text-base font-semibold text-slate-800 mb-3">Missing Skills</h3>
            {result.missing_skills && result.missing_skills.length > 0 ? (
              <div className="flex flex-wrap gap-2">
                {result.missing_skills.map((skill, idx) => (
                  <span
                    key={idx}
                    className="px-3 py-1 rounded-full text-xs font-medium bg-rose-50 text-rose-700 border border-rose-200"
                  >
                    {skill}
                  </span>
                ))}
              </div>
            ) : (
              <p className="text-sm text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-lg px-3 py-2 inline-block">
                Great match! No missing skills detected from the job description.
              </p>
            )}
          </div>

          {/* Bullet Improvements */}
          {result.bullet_improvements && result.bullet_improvements.length > 0 && (
            <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm">
              <h3 className="text-base font-semibold text-slate-800 mb-3">Bullet Improvements</h3>
              <ul className="list-disc list-inside space-y-2 text-sm text-slate-700">
                {result.bullet_improvements.map((tip, idx) => (
                  <li key={idx}>{tip}</li>
                ))}
              </ul>
            </div>
          )}

          {/* Interview Questions */}
          {result.interview_questions && result.interview_questions.length > 0 && (
            <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm">
              <h3 className="text-base font-semibold text-slate-800 mb-3">Suggested Interview Questions</h3>
              <ol className="list-decimal list-inside space-y-2 text-sm text-slate-700">
                {result.interview_questions.map((q, idx) => (
                  <li key={idx}>{q}</li>
                ))}
              </ol>
            </div>
          )}
        </div>
      )}
    </div>
  );
}