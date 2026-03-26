import { AnimatePresence, motion } from "framer-motion";
import {
  FileText,
  Home,
  LayoutDashboard,
  Menu,
  Sparkles,
  X,
} from "lucide-react";
import { useState } from "react";
import { NavLink } from "react-router-dom";

const navItems = [
  { to: "/", label: "Home", icon: Home },
  { to: "/resume-form", label: "Resume Form", icon: Sparkles },
  { to: "/analysis", label: "AI Analysis", icon: LayoutDashboard },
  { to: "/preview", label: "Resume Preview", icon: FileText },
];

function Sidebar() {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="fixed left-4 top-4 z-50 rounded-xl border border-white/20 bg-slate-900/70 p-2 text-slate-100 backdrop-blur md:hidden"
      >
        <Menu className="h-5 w-5" />
      </button>

      <aside className="hidden h-screen w-72 shrink-0 border-r border-white/10 bg-slate-950/70 p-4 backdrop-blur md:block">
        <SidebarContent />
      </aside>

      <AnimatePresence>
        {open && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setOpen(false)}
              className="fixed inset-0 z-40 bg-black/60 md:hidden"
            />
            <motion.aside
              initial={{ x: -320 }}
              animate={{ x: 0 }}
              exit={{ x: -320 }}
              transition={{ type: "spring", stiffness: 260, damping: 24 }}
              className="fixed left-0 top-0 z-50 h-screen w-72 border-r border-white/10 bg-slate-950/95 p-4 backdrop-blur md:hidden"
            >
              <div className="mb-4 flex justify-end">
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  className="rounded-lg border border-white/20 p-1.5 text-slate-100"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <SidebarContent onNavigate={() => setOpen(false)} />
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </>
  );
}

function SidebarContent({ onNavigate }) {
  return (
    <div className="flex h-full flex-col">
      <div className="mb-8 rounded-2xl border border-white/10 bg-white/5 p-4">
        <p className="text-xs uppercase tracking-[0.22em] text-indigo-300">AI Suite</p>
        <h1 className="mt-2 text-xl font-semibold text-white">Auto Resume Builder</h1>
        <p className="mt-1 text-xs text-slate-400">Design-first ATS resume workflow</p>
      </div>

      <nav className="space-y-2">
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              onClick={onNavigate}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition ${
                  isActive
                    ? "bg-gradient-to-r from-indigo-500/90 to-violet-500/90 text-white shadow-lg"
                    : "text-slate-300 hover:bg-white/10 hover:text-white"
                }`
              }
            >
              <Icon className="h-4 w-4" />
              {item.label}
            </NavLink>
          );
        })}
      </nav>

      <div className="mt-auto rounded-2xl border border-indigo-400/20 bg-indigo-500/10 p-4 text-xs text-indigo-100">
        AI-ready, export-ready, recruiter-ready.
      </div>
    </div>
  );
}

export default Sidebar;
