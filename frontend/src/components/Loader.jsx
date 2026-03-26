import { motion } from "framer-motion";

function Loader({ label = "AI is processing..." }) {
  return (
    <div className="space-y-4 rounded-2xl border border-white/10 bg-white/5 p-5">
      <div className="flex items-center gap-3">
        <motion.div
          className="h-4 w-4 rounded-full bg-sky-400"
          animate={{ opacity: [0.3, 1, 0.3] }}
          transition={{ duration: 1.2, repeat: Infinity }}
        />
        <p className="text-sm text-slate-200">{label}</p>
      </div>
      <div className="space-y-2">
        {[1, 2, 3].map((line) => (
          <div key={line} className="h-3 animate-pulse rounded bg-white/10" />
        ))}
      </div>
    </div>
  );
}

export default Loader;
