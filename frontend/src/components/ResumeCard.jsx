import { motion } from "framer-motion";

function ResumeCard({ children, className = "" }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
      className={`rounded-3xl border border-white/10 bg-white/5 p-5 backdrop-blur-xl shadow-[0_24px_60px_-30px_rgba(79,70,229,0.5)] ${className}`}
    >
      {children}
    </motion.div>
  );
}

export default ResumeCard;
