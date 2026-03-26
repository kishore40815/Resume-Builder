import { motion } from "framer-motion";

function AnalysisCard({ title, icon: Icon, items = [], tone = "indigo" }) {
  const toneClass =
    tone === "rose"
      ? "from-rose-500/30 to-rose-500/5 border-rose-300/30"
      : tone === "amber"
        ? "from-amber-500/30 to-amber-500/5 border-amber-300/30"
        : "from-indigo-500/30 to-indigo-500/5 border-indigo-300/30";

  return (
    <motion.article
      whileHover={{ y: -2 }}
      transition={{ type: "spring", stiffness: 280, damping: 20 }}
      className={`rounded-2xl border bg-gradient-to-br p-4 shadow-2xl ${toneClass}`}
    >
      <div className="mb-3 flex items-center gap-2 text-white">
        {Icon ? <Icon className="h-4 w-4" /> : null}
        <h3 className="text-sm font-semibold tracking-wide">{title}</h3>
      </div>
      <ul className="space-y-2 text-sm text-slate-200">
        {items.map((item, index) => (
          <li key={index} className="rounded-xl bg-black/20 px-3 py-2">
            {item}
          </li>
        ))}
      </ul>
    </motion.article>
  );
}

export default AnalysisCard;
