import { useMemo, useRef, useState } from "react";
import html2pdf from "html2pdf.js";
import { motion } from "framer-motion";
import ResumeCard from "../components/ResumeCard";
import { KEYS, loadData, saveData } from "../utils/storage";

function ResumePreviewPage() {
  const [content, setContent] = useState(loadData(KEYS.resume, ""));
  const [profile] = useState(loadData(KEYS.profile, null));
  const [analysis] = useState(loadData(KEYS.analysis, null));
  const [savingPdf, setSavingPdf] = useState(false);
  const [savingWord, setSavingWord] = useState(false);
  const resumeSheetRef = useRef(null);

  const wordCount = useMemo(() => {
    return content.trim() ? content.trim().split(/\s+/).length : 0;
  }, [content]);

  function getExportStyleText() {
    return `
      @page { size: A4; margin: 12mm 10mm 12mm 10mm; }
      html, body { margin: 0; padding: 0; background: #fff; }
      .resume-page {
        width: auto;
        min-height: auto;
        box-sizing: border-box;
        border: 1px solid #4b5563;
        padding: 6mm;
        background: #fff;
        color: #111827;
        font-family: "Times New Roman", serif;
      }
      .resume-header { display: table; width: 100%; table-layout: fixed; }
      .resume-header > div:first-child { display: table-cell; width: 80%; vertical-align: top; }
      .resume-header > div:last-child { display: table-cell; width: 20%; vertical-align: top; text-align: right; }
      .resume-header p { margin: 0 0 5px; font-size: 12pt; line-height: 1.3; }
      .resume-photo-box {
        width: 32mm; min-width: 32mm; height: 40mm; border: 1px solid #4b5563;
        display: flex; align-items: center; justify-content: center; background: #f3f4f6;
        overflow: hidden;
      }
      .resume-photo { width: 32mm; height: 40mm; display: block; }
      .resume-photo-placeholder { font-size: 10pt; color: #4b5563; letter-spacing: 0.08em; }
      .resume-divider { margin: 10px 0 12px; border-top: 1.5px solid #111827; }
      .resume-block { margin-bottom: 11px; }
      .resume-page h3 {
        margin: 0 0 5px; font-size: 12.5pt; line-height: 1.15;
        font-weight: 700; text-transform: uppercase;
      }
      .resume-page p, .resume-page li, .resume-page td, .resume-page th {
        font-size: 11pt; line-height: 1.42;
      }
      .resume-list, .resume-sublist { margin: 0; padding-left: 15px; list-style: none; }
      .resume-list li, .resume-sublist li {
        position: relative; margin: 0 0 3px; padding-left: 15px;
      }
      .resume-list li::before {
        content: "❖"; position: absolute; left: 0; top: 0; font-size: 9.5pt;
      }
      .resume-sublist li::before {
        content: "•"; position: absolute; left: 2px; top: 0; font-size: 11pt;
      }
      table { width: 100%; border-collapse: collapse; table-layout: fixed; }
      table, th, td { border: 1px solid #4b5563; }
      th, td { padding: 4.2px 5px; text-align: left; vertical-align: top; overflow-wrap: anywhere; }
      th { font-weight: 700; }
      .col-degree { width: 27%; }
      .col-school { width: 35%; }
      .col-score { width: 20%; }
      .col-year { width: 18%; }
      .align-center { text-align: center; vertical-align: middle; }
      .resume-project-item { margin-bottom: 6px; }
      .resume-project-title { margin: 0 0 2px; text-decoration: underline; }
      .resume-link { color: #1d4ed8; text-decoration: underline; word-break: break-all; }
      .resume-signature-row {
        display: flex; justify-content: space-between; gap: 12px;
        margin-top: 8px; padding-top: 5px; border-top: 1px solid #9ca3af;
      }
      .resume-signature-row p { margin: 0; }
    `;
  }

  function buildWordHtml() {
    if (!resumeSheetRef.current) {
      return "";
    }

    const clonedNode = resumeSheetRef.current.cloneNode(true);
    if (clonedNode instanceof HTMLElement) {
      clonedNode.classList.add("word-export");
    }

    return `<!DOCTYPE html>
      <html>
        <head>
          <meta charset="utf-8" />
          <meta name="viewport" content="width=device-width, initial-scale=1.0" />
          <style>${getExportStyleText()}</style>
        </head>
        <body>
          ${clonedNode instanceof HTMLElement ? clonedNode.outerHTML : resumeSheetRef.current.outerHTML}
        </body>
      </html>`;
  }

  async function downloadPdf() {
    if (!resumeSheetRef.current) {
      return;
    }

    setSavingPdf(true);
    const options = {
      margin: [8, 8],
      filename: "ai-auto-resume.pdf",
      image: { type: "jpeg", quality: 0.98 },
      html2canvas: { scale: 2, useCORS: true },
      jsPDF: { unit: "mm", format: "a4", orientation: "portrait" },
      pagebreak: { mode: ["css", "legacy"] },
    };

    try {
      await html2pdf().set(options).from(resumeSheetRef.current).save();
    } finally {
      setSavingPdf(false);
    }
  }

  function downloadWord() {
    if (!resumeSheetRef.current) {
      return;
    }

    try {
      setSavingWord(true);
      const html = buildWordHtml();
      const blob = new Blob(["\ufeff", html], {
        type: "application/msword;charset=utf-8",
      });
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = "ai-auto-resume.doc";
      document.body.appendChild(anchor);
      anchor.click();
      document.body.removeChild(anchor);
      URL.revokeObjectURL(url);
    } finally {
      setSavingWord(false);
    }
  }

  function handleChange(value) {
    setContent(value);
    saveData(KEYS.resume, value);
  }

  function getObjectivePoints() {
    const interests = profile?.career_interests || "software engineering";
    const strengths = analysis?.strengths || [];
    const tips = analysis?.improvement_tips || [];
    return [
      `Career-focused candidate aiming for ${interests}.`,
      strengths[0] || "Strong foundation in practical, scalable, and data-driven problem solving.",
      tips[0] || "Committed to delivering measurable outcomes through disciplined execution.",
    ];
  }

  function normalizeUrl(value) {
    if (!value) {
      return "";
    }
    return value.startsWith("http://") || value.startsWith("https://")
      ? value
      : `https://${value}`;
  }

  const objectivePoints = getObjectivePoints();
  const education = profile?.education || [];
  const skills = profile?.skills || [];
  const tools = profile?.tools_technologies || [];
  const projects = profile?.projects || [];
  const experience = profile?.experience || [];
  const certifications = profile?.certifications || [];
  const activities = profile?.extracurricular_activities || [];
  const declaration =
    profile?.declaration ||
    "I hereby declare that the information provided above is true and correct to the best of my knowledge.";
  const githubUrl = normalizeUrl(profile?.github || "");
  const linkedinUrl = normalizeUrl(profile?.linkedin || "");
  const formattedDate = new Date().toLocaleDateString("en-GB");

  return (
    <section className="space-y-5">
      <div className="grid gap-5 lg:grid-cols-2">
        <ResumeCard>
          <h1 className="text-2xl font-semibold text-white">Resume Template Preview</h1>
          <p className="mt-2 text-sm text-slate-300">Export as Word or PDF. Template remains A4 aligned and print-safe.</p>

          <textarea
            rows={14}
            value={content}
            onChange={(e) => handleChange(e.target.value)}
            placeholder="AI generated raw markdown is stored here (optional to edit)."
            className="mt-4 w-full rounded-xl border border-white/15 bg-slate-900/60 px-3 py-2 font-mono text-sm text-slate-100 outline-none focus:border-sky-400/70"
          />

          <div className="mt-3 flex items-center justify-between">
            <p className="text-xs text-slate-500">Word count: {wordCount}</p>
            <div className="flex flex-wrap gap-2">
              <motion.button
                whileHover={{ scale: 1.02 }}
                type="button"
                onClick={downloadWord}
                disabled={savingWord}
                className="rounded-xl border border-white/20 bg-white/10 px-4 py-2 text-sm font-semibold text-slate-100 disabled:opacity-50"
              >
                {savingWord ? "Generating Word..." : "Download as Word"}
              </motion.button>
              <motion.button
                whileHover={{ scale: 1.02 }}
                type="button"
                onClick={downloadPdf}
                disabled={savingPdf}
                className="rounded-xl bg-gradient-to-r from-emerald-500 to-sky-500 px-4 py-2 text-sm font-semibold text-white disabled:opacity-50"
              >
                {savingPdf ? "Generating PDF..." : "Download as PDF"}
              </motion.button>
            </div>
          </div>
        </ResumeCard>

        <div
          className="resume-template rounded-3xl border border-white/10 bg-white/5 p-4 backdrop-blur-xl"
        >
          <div ref={resumeSheetRef} className="resume-page">
            <div className="resume-header">
              <div>
                <p><strong>NAME:</strong> {(profile?.name || "Candidate Name").toUpperCase()}</p>
                <p><strong>MOBILE NO:</strong> {profile?.phone || "-"}</p>
                <p><strong>E-Mail:</strong> {profile?.email || "-"}</p>
                <p>
                  <strong>GITHUB:</strong>{" "}
                  {githubUrl ? (
                    <a href={githubUrl} target="_blank" rel="noreferrer" className="resume-link">
                      {profile?.github}
                    </a>
                  ) : (
                    "-"
                  )}
                </p>
                <p>
                  <strong>LINKEDIN:</strong>{" "}
                  {linkedinUrl ? (
                    <a href={linkedinUrl} target="_blank" rel="noreferrer" className="resume-link">
                      {profile?.linkedin}
                    </a>
                  ) : (
                    "-"
                  )}
                </p>
              </div>
              <div className="resume-photo-box">
                {profile?.photo_data_url ? (
                  <img src={profile.photo_data_url} alt="Profile" className="resume-photo" />
                ) : (
                  <div className="resume-photo-placeholder">PHOTO</div>
                )}
              </div>
            </div>

            <div className="resume-divider" />

            <section className="resume-block resume-section-box avoid-break">
              <h3>CAREER OBJECTIVE:</h3>
              <ul className="resume-list">
                {objectivePoints.map((point, index) => (
                  <li key={index}>{point}</li>
                ))}
              </ul>
            </section>

            <section className="resume-block resume-section-box avoid-break">
              <h3>EDUCATION:</h3>
              <table className="resume-education-table">
                <colgroup>
                  <col className="col-degree" />
                  <col className="col-school" />
                  <col className="col-score" />
                  <col className="col-year" />
                </colgroup>
                <thead>
                  <tr>
                    <th>DEGREE/SCHOOL</th>
                    <th>UNIVERSITY/SCHOOL NAME</th>
                    <th>CGPA/PERCENTAGE</th>
                    <th>YEAR</th>
                  </tr>
                </thead>
                <tbody>
                  {(education.length ? education : [{
                    degree_school: profile?.degree || "-",
                    institution: "-",
                    score: "-",
                    year: "-",
                  }]).map((row, index) => (
                    <tr key={index}>
                      <td>{row.degree_school}</td>
                      <td>{row.institution}</td>
                      <td className="align-center">{row.score}</td>
                      <td className="align-center">{row.year}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </section>

            <section className="resume-block resume-section-box avoid-break">
              <h3>TECHNICAL SKILLS:</h3>
              <ul className="resume-list">
                {(skills.length ? skills : ["Add skills"]).map((item, index) => (
                  <li key={index}>{item}</li>
                ))}
              </ul>
            </section>

            <section className="resume-block resume-section-box avoid-break">
              <h3>TOOLS & TECHNOLOGIES:</h3>
              <ul className="resume-list">
                {(tools.length ? tools : ["Add tools"]).map((item, index) => (
                  <li key={index}>{item}</li>
                ))}
              </ul>
            </section>

            <section className="resume-block resume-section-box">
              <h3>PROJECT EXPERIENCE:</h3>
              {(projects.length ? projects : [{ title: "Add project", description: "-" }]).map((project, index) => (
                <div key={index} className="resume-project-item">
                  <p className="resume-project-title"><strong>{project.title}</strong></p>
                  <ul className="resume-sublist">
                    <li>{project.description}</li>
                  </ul>
                </div>
              ))}
            </section>

            <section className="resume-block resume-section-box">
              <h3>EXPERIENCE:</h3>
              {(experience.length ? experience : [{ role: "Add role", company: "Add company", duration: "", description: "-" }]).map((item, index) => (
                <div key={index} className="resume-project-item">
                  <p className="resume-project-title"><strong>{item.role}</strong> - {item.company} {item.duration ? `(${item.duration})` : ""}</p>
                  <ul className="resume-sublist">
                    <li>{item.description}</li>
                  </ul>
                </div>
              ))}
            </section>

            <section className="resume-block resume-section-box avoid-break">
              <h3>CERTIFICATIONS:</h3>
              <ul className="resume-list">
                {(certifications.length ? certifications : ["Add certifications"]).map((item, index) => (
                  <li key={index}>{item}</li>
                ))}
              </ul>
            </section>

            <section className="resume-block resume-section-box avoid-break">
              <h3>EXTRA CURRICULAR ACTIVITIES:</h3>
              <ul className="resume-list">
                {(activities.length ? activities : ["Add activities"]).map((item, index) => (
                  <li key={index}>{item}</li>
                ))}
              </ul>
            </section>

            <section className="resume-block resume-section-box avoid-break">
              <h3>DECLARATION:</h3>
              <p>{declaration}</p>
              <div className="resume-signature-row">
                <p><strong>Date:</strong> {formattedDate}</p>
                <p><strong>Signature:</strong> {profile?.name || "Candidate"}</p>
              </div>
            </section>
          </div>
        </div>
      </div>
    </section>
  );
}

export default ResumePreviewPage;
