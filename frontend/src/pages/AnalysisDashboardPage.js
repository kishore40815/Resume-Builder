import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { AlertTriangle, BriefcaseBusiness, Lightbulb, ShieldCheck } from "lucide-react";
import { Link } from "react-router-dom";
import AnalysisCard from "../components/AnalysisCard";
import Loader from "../components/Loader";
import ResumeCard from "../components/ResumeCard";
import { api } from "../services/api";
import { KEYS, loadData, saveData } from "../utils/storage";

function AnalysisDashboardPage() {
  const [analysis] = useState(loadData(KEYS.analysis, null));
  const [resume, setResume] = useState(loadData(KEYS.resume, ""));
  const [jobDescription, setJobDescription] = useState("");
  const [skillGap, setSkillGap] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const canOptimize = useMemo(
    () => Boolean(resume.trim().length > 20 && jobDescription.trim().length > 20),
    [resume, jobDescription]
  );

  async function runEnhancement() {
    if (!resume.trim()) {
      setError("Generate a resume first from the form page.");
      return;
    }

    try {
      setLoading(true);
      setError("");
      const enhanced = await api.enhanceResume(resume);
      setResume(enhanced.enhanced_content);
      saveData(KEYS.resume, enhanced.enhanced_content);
    } catch (err) {
      setError(err.message || "Failed to enhance resume.");
    } finally {
      setLoading(false);
    }
  }

  async function optimizeForJob() {
    if (!canOptimize) {
      setError("Add a detailed job description (20+ characters).");
      return;
    }

    try {
      setLoading(true);
      setError("");

      const [optimized, gap] = await Promise.all([
        api.optimizeForJob(resume, jobDescription),
        api.skillGap(resume, jobDescription),
      ]);

      setResume(optimized.optimized_content);
      saveData(KEYS.resume, optimized.optimized_content);
      setSkillGap(gap);
    } catch (err) {
      setError(err.message || "Failed to optimize resume for this job.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="space-y-5">
      {!analysis ? (
        <ResumeCard>
          <p className="text-sm text-slate-300">
            No analysis found yet. Complete the resume form and generate profile analysis first.
          </p>
          <Link
            to="/resume-form"
            className="mt-3 inline-flex rounded-xl bg-gradient-to-r from-sky-500 to-violet-500 px-4 py-2 text-sm font-semibold text-white"
          >
            Open Resume Form
          </Link>
        </ResumeCard>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          <AnalysisCard title="Strengths" icon={ShieldCheck} items={analysis.strengths || []} tone="indigo" />
          <AnalysisCard title="Weaknesses" icon={AlertTriangle} items={analysis.weaknesses || []} tone="rose" />
          <AnalysisCard title="Suggested Roles" icon={BriefcaseBusiness} items={analysis.suggested_roles || []} tone="amber" />
          <AnalysisCard title="Improvement Tips" icon={Lightbulb} items={analysis.improvement_tips || []} tone="indigo" />
        </div>
      )}

      <ResumeCard>
        <div className="grid gap-5 lg:grid-cols-[1.2fr_0.8fr]">
          <div className="space-y-3">
            <h3 className="text-lg font-semibold text-white">Job-specific Optimizer</h3>
            <textarea
              rows={8}
              className="w-full rounded-2xl border border-white/15 bg-slate-900/60 px-3 py-2 text-sm text-slate-100 outline-none focus:border-sky-400/70"
              placeholder="Paste target job description..."
              value={jobDescription}
              onChange={(e) => setJobDescription(e.target.value)}
            />
            <div className="flex flex-wrap gap-2">
              <motion.button
                whileHover={{ scale: 1.02 }}
                type="button"
                onClick={runEnhancement}
                className="rounded-xl border border-white/20 bg-white/10 px-4 py-2 text-sm font-semibold text-slate-100"
              >
                Enhance Resume
              </motion.button>
              <motion.button
                whileHover={{ scale: 1.02 }}
                type="button"
                onClick={optimizeForJob}
                className="rounded-xl bg-gradient-to-r from-emerald-500 to-sky-500 px-4 py-2 text-sm font-semibold text-white"
              >
                Optimize for Job
              </motion.button>
              <Link
                to="/preview"
                className="rounded-xl border border-white/20 px-4 py-2 text-sm font-semibold text-slate-100"
              >
                Open Preview
              </Link>
            </div>
            {error ? <p className="rounded-xl border border-rose-400/40 bg-rose-500/10 px-3 py-2 text-xs text-rose-200">{error}</p> : null}
          </div>

          <div className="space-y-3">
            <h4 className="text-sm font-semibold uppercase tracking-[0.2em] text-slate-300">Skill Gap Analyzer</h4>
            {loading ? (
              <Loader label="Running analysis..." />
            ) : (
              <div className="space-y-3 rounded-2xl border border-white/10 bg-black/20 p-4">
                <p className="text-xs uppercase tracking-[0.2em] text-slate-400">Keyword Coverage</p>
                <div className="h-2 overflow-hidden rounded-full bg-white/10">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${skillGap?.coverage_percent || 0}%` }}
                    transition={{ duration: 0.4 }}
                    className="h-full bg-gradient-to-r from-sky-500 to-violet-500"
                  />
                </div>
                <p className="text-sm text-slate-200">{skillGap?.coverage_percent || 0}%</p>
                <div>
                  <p className="mb-1 text-xs uppercase tracking-[0.15em] text-slate-400">Missing Keywords</p>
                  <p className="text-sm text-slate-200">
                    {skillGap?.missing_keywords?.length
                      ? skillGap.missing_keywords.join(", ")
                      : "Run optimization to view missing terms."}
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      </ResumeCard>
    </section>
  );
}

export default AnalysisDashboardPage;
