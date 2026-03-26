import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import ResumeCard from "../components/ResumeCard";
import { ArrowRight, BrainCircuit, FileBadge, Sparkles } from "lucide-react";

function HomePage() {
  return (
    <section className="relative overflow-hidden py-4">
      <div className="pointer-events-none absolute -left-32 -top-24 h-72 w-72 rounded-full bg-indigo-500/20 blur-3xl" />
      <div className="pointer-events-none absolute -right-20 top-1/3 h-80 w-80 rounded-full bg-violet-500/20 blur-3xl" />

      <div className="grid gap-6 lg:grid-cols-2 lg:items-center">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
        >
          <p className="mb-4 inline-flex rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs font-semibold tracking-[0.18em] text-sky-200 backdrop-blur">
            NEXT-GEN RESUME STUDIO
          </p>
          <h1 className="text-4xl font-semibold tracking-tight text-white sm:text-5xl">
            Build recruiter-ready resumes with an AI co-pilot.
          </h1>
          <p className="mt-4 max-w-xl text-base text-slate-300 sm:text-lg">
            A premium workflow for profile intake, ATS optimization, job targeting,
            and pristine Word/PDF exports from one modern dashboard.
          </p>

          <div className="mt-8 flex flex-wrap gap-3">
          <Link
            to="/resume-form"
            className="inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-sky-500 to-violet-500 px-5 py-3 text-sm font-semibold text-white shadow-xl transition hover:brightness-110"
          >
            Start Building
            <ArrowRight className="h-4 w-4" />
          </Link>
          <Link
            to="/analysis"
            className="rounded-2xl border border-white/15 bg-white/5 px-5 py-3 text-sm font-semibold text-slate-100 transition hover:bg-white/10"
          >
            Open AI Dashboard
          </Link>
        </div>
        </motion.div>

        <div className="grid gap-4 sm:grid-cols-2">
          <ResumeCard>
            <Feature icon={BrainCircuit} title="AI Profile Analysis" text="Strengths, weaknesses, role suggestions, and strategic advice." />
          </ResumeCard>
          <ResumeCard>
            <Feature icon={Sparkles} title="Guided Form Wizard" text="Step-by-step intake with validation and smooth transitions." />
          </ResumeCard>
          <ResumeCard>
            <Feature icon={FileBadge} title="A4 Resume Preview" text="Professional one-page layout with alignment-safe exports." />
          </ResumeCard>
          <ResumeCard>
            <Feature icon={ArrowRight} title="Job Optimization" text="Tailor your resume to every role using keyword-aware AI." />
          </ResumeCard>
        </div>
      </div>
    </section>
  );
}

function Feature({ icon: Icon, title, text }) {
  return (
    <div>
      <div className="mb-3 inline-flex rounded-xl bg-white/10 p-2 text-sky-300">
        <Icon className="h-4 w-4" />
      </div>
      <h3 className="text-base font-semibold text-white">{title}</h3>
      <p className="mt-1 text-sm text-slate-300">{text}</p>
    </div>
  );
}

export default HomePage;
