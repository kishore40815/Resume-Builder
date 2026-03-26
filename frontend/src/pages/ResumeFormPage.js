import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { CheckCircle2, ImageUp, Plus, Trash2 } from "lucide-react";
import { useNavigate } from "react-router-dom";
import Loader from "../components/Loader";
import ResumeCard from "../components/ResumeCard";
import StepForm from "../components/StepForm";
import { api } from "../services/api";
import { sampleProfile } from "../utils/sampleData";
import { KEYS, saveData } from "../utils/storage";

const PASSPORT_RATIO = 35 / 45;

const INITIAL_FORM = {
  name: "",
  email: "",
  phone: "",
  photo_data_url: "",
  github: "",
  linkedin: "",
  career_interests: "",
  degree: "",
  education: [{ degree_school: "", institution: "", score: "", year: "" }],
  skills: "",
  tools_technologies: "",
  projects: [{ title: "", description: "" }],
  experience: [{ role: "", company: "", duration: "", description: "" }],
  certifications: "",
  extracurricular_activities: "",
  declaration:
    "I hereby declare that the information provided above is true and correct to the best of my knowledge.",
};

function ResumeFormPage() {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [toast, setToast] = useState("");
  const [stepErrors, setStepErrors] = useState({});
  const [form, setForm] = useState(INITIAL_FORM);

  const totalSteps = 5;

  const skillsArray = useMemo(
    () => form.skills.split(",").map((item) => item.trim()).filter(Boolean),
    [form.skills]
  );

  function showToast(message) {
    setToast(message);
    window.setTimeout(() => setToast(""), 2200);
  }

  function updateField(field, value) {
    setForm((prev) => ({ ...prev, [field]: value }));
    setStepErrors((prev) => ({ ...prev, [field]: "" }));
  }

  function updateListItem(listName, index, field, value) {
    setForm((prev) => {
      const cloned = [...prev[listName]];
      cloned[index] = { ...cloned[index], [field]: value };
      return { ...prev, [listName]: cloned };
    });
  }

  function addListItem(listName, item) {
    setForm((prev) => ({ ...prev, [listName]: [...prev[listName], item] }));
  }

  function removeListItem(listName, index) {
    setForm((prev) => {
      const cloned = prev[listName].filter((_, idx) => idx !== index);
      return { ...prev, [listName]: cloned.length ? cloned : [INITIAL_FORM[listName][0]] };
    });
  }

  function readImage(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result || ""));
      reader.onerror = () => reject(new Error("Failed to read image file."));
      reader.readAsDataURL(file);
    });
  }

  function loadImage(src) {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = () => reject(new Error("Invalid image selected."));
      img.src = src;
    });
  }

  async function cropToPassport(file) {
    const src = await readImage(file);
    const image = await loadImage(src);

    const sourceRatio = image.width / image.height;
    let sx = 0;
    let sy = 0;
    let sw = image.width;
    let sh = image.height;

    if (sourceRatio > PASSPORT_RATIO) {
      sw = image.height * PASSPORT_RATIO;
      sx = (image.width - sw) / 2;
    } else {
      sh = image.width / PASSPORT_RATIO;
      sy = (image.height - sh) / 2;
    }

    const canvas = document.createElement("canvas");
    canvas.width = 350;
    canvas.height = 450;
    const ctx = canvas.getContext("2d");

    if (!ctx) {
      throw new Error("Unable to process image.");
    }

    ctx.drawImage(image, sx, sy, sw, sh, 0, 0, canvas.width, canvas.height);
    return canvas.toDataURL("image/jpeg", 0.92);
  }

  async function handlePhotoUpload(event) {
    const file = event.target.files?.[0];
    if (!file) {
      return;
    }

    try {
      const processed = await cropToPassport(file);
      updateField("photo_data_url", processed);
      showToast("Passport photo uploaded");
    } catch (err) {
      setError(err.message || "Unable to upload image.");
    }
  }

  function validateStep(targetStep) {
    const errors = {};

    if (targetStep === 1) {
      if (!form.name.trim()) {
        errors.name = "Name is required";
      }
      if (!form.email.trim()) {
        errors.email = "Email is required";
      }
      if (!form.phone.trim()) {
        errors.phone = "Mobile number is required";
      }
    }

    if (targetStep === 2) {
      const validEducation = form.education.some(
        (item) => item.degree_school.trim() && item.institution.trim() && item.score.trim() && item.year.trim()
      );
      if (!validEducation) {
        errors.education = "Add at least one complete education row";
      }
      if (!form.skills.trim()) {
        errors.skills = "At least one skill is required";
      }
    }

    if (targetStep === 3) {
      const validProject = form.projects.some((p) => p.title.trim() && p.description.trim().length >= 10);
      if (!validProject) {
        errors.projects = "Add one project with title and meaningful description";
      }
    }

    if (targetStep === 4) {
      if (!form.career_interests.trim()) {
        errors.career_interests = "Career interests are required";
      }
    }

    setStepErrors(errors);
    return Object.keys(errors).length === 0;
  }

  function onNext() {
    setError("");
    if (!validateStep(step)) {
      return;
    }
    setStep((prev) => Math.min(prev + 1, totalSteps));
  }

  function onBack() {
    setError("");
    setStep((prev) => Math.max(prev - 1, 1));
  }

  function fillSample() {
    setForm(sampleProfile);
    setError("");
    setStepErrors({});
    showToast("Random sample profile loaded");
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (!validateStep(step)) {
      return;
    }

    const commaToList = (value) =>
      value
        .split(",")
        .map((item) => item.trim())
        .filter(Boolean);

    const payload = {
      ...form,
      skills: skillsArray,
      tools_technologies: commaToList(form.tools_technologies),
      certifications: commaToList(form.certifications),
      extracurricular_activities: commaToList(form.extracurricular_activities),
      education: form.education.filter(
        (item) => item.degree_school.trim() && item.institution.trim() && item.score.trim() && item.year.trim()
      ),
      projects: form.projects.filter((p) => p.title.trim() && p.description.trim()),
      experience: form.experience.filter((e) => e.role.trim() && e.company.trim() && e.description.trim()),
    };

    try {
      setLoading(true);
      setError("");
      const [analysis, resumeResult] = await Promise.all([
        api.analyzeProfile(payload),
        api.generateResume(payload),
      ]);

      saveData(KEYS.profile, payload);
      saveData(KEYS.analysis, analysis);
      saveData(KEYS.resume, resumeResult.resume_markdown);

      showToast("Resume generated successfully");
      navigate("/analysis");
    } catch (err) {
      setError(err.message || "Something went wrong while processing your profile.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="space-y-5">
      {toast ? (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0 }}
          className="rounded-xl border border-emerald-400/30 bg-emerald-500/10 px-4 py-2 text-sm text-emerald-200"
        >
          {toast}
        </motion.div>
      ) : null}

      <ResumeCard>
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-2xl font-semibold text-white">Resume Builder Wizard</h3>
            <p className="text-sm text-slate-300">Modern 5-step workflow with AI-ready profile structure</p>
          </div>
          <button
            type="button"
            onClick={fillSample}
            className="rounded-xl border border-white/15 bg-white/10 px-3 py-2 text-xs font-semibold text-slate-100 transition hover:bg-white/15"
          >
            Load Random Sample
          </button>
        </div>

        {loading ? (
          <Loader label="Crafting your profile and generating resume..." />
        ) : (
          <StepForm
            currentStep={step}
            totalSteps={totalSteps}
            onNext={onNext}
            onBack={onBack}
            onSubmit={handleSubmit}
            loading={loading}
            error={error}
            renderStep={(activeStep) =>
              renderStepContent(activeStep, form, stepErrors, {
                updateField,
                updateListItem,
                addListItem,
                removeListItem,
                handlePhotoUpload,
              })
            }
          />
        )}
      </ResumeCard>
    </section>
  );
}

function renderStepContent(step, form, errors, actions) {
  const {
    updateField,
    updateListItem,
    addListItem,
    removeListItem,
    handlePhotoUpload,
  } = actions;

  if (step === 1) {
    return (
      <div className="grid gap-4 md:grid-cols-2">
        <Field label="Full Name" value={form.name} onChange={(v) => updateField("name", v)} placeholder="Alex Carter" error={errors.name} />
        <Field label="Email" type="email" value={form.email} onChange={(v) => updateField("email", v)} placeholder="alex@example.com" error={errors.email} />
        <Field label="Mobile Number" value={form.phone} onChange={(v) => updateField("phone", v)} placeholder="+91 9000012345" error={errors.phone} />
        <Field label="Career Interests" value={form.career_interests} onChange={(v) => updateField("career_interests", v)} placeholder="Backend engineering, product systems" error={errors.career_interests} />
        <Field label="GitHub" value={form.github} onChange={(v) => updateField("github", v)} placeholder="github.com/username" />
        <Field label="LinkedIn" value={form.linkedin} onChange={(v) => updateField("linkedin", v)} placeholder="linkedin.com/in/username" />

        <div className="md:col-span-2 rounded-2xl border border-white/10 bg-white/5 p-4">
          <p className="text-sm font-medium text-white">Passport Photo (Optional)</p>
          <p className="mt-1 text-xs text-slate-300">Auto-cropped to passport ratio for perfect top-right placement in resume.</p>
          <div className="mt-3 flex items-center gap-2">
            <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-sky-500/90 px-3 py-2 text-xs font-semibold text-white">
              <ImageUp className="h-4 w-4" /> Upload Photo
              <input type="file" accept="image/*" className="hidden" onChange={handlePhotoUpload} />
            </label>
            {form.photo_data_url ? <span className="inline-flex items-center gap-1 text-xs text-emerald-300"><CheckCircle2 className="h-4 w-4" /> Attached</span> : null}
          </div>
        </div>
      </div>
    );
  }

  if (step === 2) {
    return (
      <div className="space-y-4">
        <Field label="Current Degree" value={form.degree} onChange={(v) => updateField("degree", v)} placeholder="B.Tech / B.Sc / M.S" />
        {errors.education ? <p className="text-xs text-rose-300">{errors.education}</p> : null}

        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <h4 className="text-sm font-semibold text-slate-100">Education Rows</h4>
            <button
              type="button"
              onClick={() => addListItem("education", { degree_school: "", institution: "", score: "", year: "" })}
              className="inline-flex items-center gap-1 rounded-lg border border-white/15 px-2 py-1 text-xs text-slate-200"
            >
              <Plus className="h-3 w-3" /> Add
            </button>
          </div>
          {form.education.map((edu, index) => (
            <div key={index} className="grid gap-2 rounded-xl border border-white/10 bg-black/20 p-3 md:grid-cols-4">
              <Field compact label="Degree" value={edu.degree_school} onChange={(v) => updateListItem("education", index, "degree_school", v)} placeholder="B.Sc CS" />
              <Field compact label="Institution" value={edu.institution} onChange={(v) => updateListItem("education", index, "institution", v)} placeholder="University" />
              <Field compact label="Score" value={edu.score} onChange={(v) => updateListItem("education", index, "score", v)} placeholder="8.2 CGPA" />
              <div className="flex items-end gap-2">
                <Field compact label="Year" value={edu.year} onChange={(v) => updateListItem("education", index, "year", v)} placeholder="2024" />
                <button type="button" onClick={() => removeListItem("education", index)} className="mb-1 rounded-lg border border-rose-400/40 p-2 text-rose-200">
                  <Trash2 className="h-3 w-3" />
                </button>
              </div>
            </div>
          ))}
        </div>

        <Field
          label="Skills (comma-separated)"
          textarea
          value={form.skills}
          onChange={(v) => updateField("skills", v)}
          placeholder="Python, React, SQL, FastAPI"
          error={errors.skills}
        />
        <Field
          label="Tools & Technologies (comma-separated)"
          textarea
          value={form.tools_technologies}
          onChange={(v) => updateField("tools_technologies", v)}
          placeholder="Git, Docker, Postman, VS Code"
        />
      </div>
    );
  }

  if (step === 3) {
    return (
      <div className="space-y-3">
        {errors.projects ? <p className="text-xs text-rose-300">{errors.projects}</p> : null}
        {form.projects.map((project, index) => (
          <div key={index} className="space-y-2 rounded-xl border border-white/10 bg-black/20 p-3">
            <div className="flex items-center justify-between">
              <h4 className="text-sm font-medium text-slate-200">Project {index + 1}</h4>
              <button type="button" onClick={() => removeListItem("projects", index)} className="rounded-lg border border-rose-400/40 p-1.5 text-rose-200">
                <Trash2 className="h-3 w-3" />
              </button>
            </div>
            <Field compact label="Title" value={project.title} onChange={(v) => updateListItem("projects", index, "title", v)} placeholder="Project title" />
            <Field compact textarea label="Description" value={project.description} onChange={(v) => updateListItem("projects", index, "description", v)} placeholder="Impact-focused summary with metrics" />
          </div>
        ))}
        <button
          type="button"
          onClick={() => addListItem("projects", { title: "", description: "" })}
          className="inline-flex items-center gap-1 rounded-lg border border-white/20 px-3 py-1.5 text-xs text-slate-200"
        >
          <Plus className="h-3 w-3" /> Add Project
        </button>
      </div>
    );
  }

  if (step === 4) {
    return (
      <div className="space-y-4">
        <div className="space-y-2">
          <h4 className="text-sm font-semibold text-slate-100">Experience</h4>
          {form.experience.map((item, index) => (
            <div key={index} className="space-y-2 rounded-xl border border-white/10 bg-black/20 p-3">
              <div className="grid gap-2 md:grid-cols-3">
                <Field compact label="Role" value={item.role} onChange={(v) => updateListItem("experience", index, "role", v)} placeholder="Software Intern" />
                <Field compact label="Company" value={item.company} onChange={(v) => updateListItem("experience", index, "company", v)} placeholder="Company" />
                <div className="flex items-end gap-2">
                  <Field compact label="Duration" value={item.duration} onChange={(v) => updateListItem("experience", index, "duration", v)} placeholder="Jan 2026 - Mar 2026" />
                  <button type="button" onClick={() => removeListItem("experience", index)} className="mb-1 rounded-lg border border-rose-400/40 p-2 text-rose-200">
                    <Trash2 className="h-3 w-3" />
                  </button>
                </div>
              </div>
              <Field compact textarea label="Contributions" value={item.description} onChange={(v) => updateListItem("experience", index, "description", v)} placeholder="Built APIs, reduced latency by 25%" />
            </div>
          ))}
          <button
            type="button"
            onClick={() => addListItem("experience", { role: "", company: "", duration: "", description: "" })}
            className="inline-flex items-center gap-1 rounded-lg border border-white/20 px-3 py-1.5 text-xs text-slate-200"
          >
            <Plus className="h-3 w-3" /> Add Experience
          </button>
        </div>

        <Field label="Certifications (comma-separated)" textarea value={form.certifications} onChange={(v) => updateField("certifications", v)} placeholder="AWS Practitioner, GCP ACE" />
        <Field label="Extra Curricular Activities (comma-separated)" textarea value={form.extracurricular_activities} onChange={(v) => updateField("extracurricular_activities", v)} placeholder="Hackathons, Volunteering" />
        <Field label="Declaration" textarea value={form.declaration} onChange={(v) => updateField("declaration", v)} />
      </div>
    );
  }

  return (
    <div className="space-y-3 text-sm text-slate-200">
      <p className="text-base font-semibold text-white">Review Before Generation</p>
      <ReviewRow label="Candidate" value={`${form.name || "-"} (${form.email || "-"})`} />
      <ReviewRow label="Skills" value={form.skills || "-"} />
      <ReviewRow label="Projects" value={`${form.projects.filter((p) => p.title.trim()).length} added`} />
      <ReviewRow label="Experience" value={`${form.experience.filter((e) => e.role.trim()).length} added`} />
      <ReviewRow label="Career Interests" value={form.career_interests || "-"} />
      <p className="rounded-xl border border-sky-400/30 bg-sky-500/10 px-3 py-2 text-xs text-sky-100">
        Click Generate Resume to run AI analysis and create your export-ready resume.
      </p>
    </div>
  );
}

function Field({ label, value, onChange, placeholder, error, textarea = false, type = "text", compact = false }) {
  const baseClass = `w-full rounded-xl border bg-slate-900/60 text-slate-100 outline-none transition ${
    compact ? "px-2.5 py-2 text-xs" : "px-3 py-2.5 text-sm"
  } ${error ? "border-rose-400/70" : "border-white/15 focus:border-sky-400/70"}`;

  return (
    <label className="block space-y-1">
      <span className={`font-medium text-slate-200 ${compact ? "text-xs" : "text-sm"}`}>{label}</span>
      {textarea ? (
        <textarea rows={compact ? 3 : 4} className={baseClass} value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} />
      ) : (
        <input type={type} className={baseClass} value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} />
      )}
      {error ? <span className="text-xs text-rose-300">{error}</span> : null}
    </label>
  );
}

function ReviewRow({ label, value }) {
  return (
    <div className="rounded-xl border border-white/10 bg-white/5 px-3 py-2">
      <p className="text-[11px] uppercase tracking-[0.18em] text-slate-400">{label}</p>
      <p className="mt-1 text-sm text-slate-100">{value}</p>
    </div>
  );
}

export default ResumeFormPage;
