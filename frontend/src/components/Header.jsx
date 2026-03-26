import { Bell, Search } from "lucide-react";

function Header({ title = "Dashboard", subtitle = "AI-powered resume workspace" }) {
  return (
    <header className="sticky top-0 z-30 border-b border-white/10 bg-slate-950/65 px-4 py-4 backdrop-blur md:px-8">
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div>
          <h2 className="text-2xl font-semibold tracking-tight text-white">{title}</h2>
          <p className="text-sm text-slate-300">{subtitle}</p>
        </div>

        <div className="flex items-center gap-3">
          <div className="hidden items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-slate-300 sm:flex">
            <Search className="h-4 w-4" />
            <span className="text-xs">Search</span>
          </div>
          <button
            type="button"
            className="rounded-xl border border-white/10 bg-white/5 p-2 text-slate-200 transition hover:bg-white/10"
          >
            <Bell className="h-4 w-4" />
          </button>
          <div className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/5 px-3 py-2">
            <div className="h-8 w-8 rounded-full bg-gradient-to-br from-indigo-400 to-violet-500" />
            <div>
              <p className="text-xs font-medium text-white">Product Designer</p>
              <p className="text-[11px] text-slate-300">Pro Plan</p>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}

export default Header;
