import { useMemo } from "react";
import { Navigate, Route, Routes, useLocation } from "react-router-dom";
import Header from "./components/Header";
import Sidebar from "./components/Sidebar";
import HomePage from "./pages/HomePage";
import ResumeFormPage from "./pages/ResumeFormPage";
import AnalysisDashboardPage from "./pages/AnalysisDashboardPage";
import ResumePreviewPage from "./pages/ResumePreviewPage";

function App() {
  const location = useLocation();

  const pageMeta = useMemo(() => {
    if (location.pathname === "/resume-form") {
      return {
        title: "Multi-Step Resume Form",
        subtitle: "Collect candidate profile with modern guided flow",
      };
    }
    if (location.pathname === "/analysis") {
      return {
        title: "AI Analysis Dashboard",
        subtitle: "Strengths, weaknesses, and role-focused insights",
      };
    }
    if (location.pathname === "/preview") {
      return {
        title: "Resume Preview & Export",
        subtitle: "A4 aligned template with Word and PDF downloads",
      };
    }
    return {
      title: "AI Auto Resume Builder",
      subtitle: "Premium workflow for building ATS-ready resumes",
    };
  }, [location.pathname]);

  return (
    <div className="flex min-h-screen bg-slate-950">
      <Sidebar />
      <div className="flex min-h-screen min-w-0 flex-1 flex-col">
        <Header title={pageMeta.title} subtitle={pageMeta.subtitle} />
        <main className="min-h-0 flex-1 overflow-y-auto px-4 pb-8 pt-6 md:px-8">
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/resume-form" element={<ResumeFormPage />} />
            <Route path="/analysis" element={<AnalysisDashboardPage />} />
            <Route path="/preview" element={<ResumePreviewPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>
      </div>
    </div>
  );
}

export default App;
