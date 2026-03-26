import { Link, NavLink } from "react-router-dom";

const navItems = [
  { to: "/resume-form", label: "Build Resume" },
  { to: "/analysis", label: "Analysis" },
  { to: "/preview", label: "Preview" },
];

function Navbar() {
  return (
    <header className="sticky top-0 z-10 border-b border-brand-100 bg-white/85 backdrop-blur">
      <div className="mx-auto flex w-full max-w-6xl items-center justify-between px-4 py-3 sm:px-6">
        <Link to="/" className="text-lg font-bold tracking-tight text-brand-800">
          AI Auto Resume Builder
        </Link>
        <nav className="flex items-center gap-1 sm:gap-2">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `rounded-full px-3 py-1.5 text-sm font-medium transition ${
                  isActive
                    ? "bg-brand-600 text-white"
                    : "text-ink hover:bg-brand-100"
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>
      </div>
    </header>
  );
}

export default Navbar;
