import { AnimatePresence, motion } from "framer-motion";
import ProgressBar from "./ProgressBar";

function StepForm({
  currentStep,
  totalSteps,
  onNext,
  onBack,
  onSubmit,
  loading,
  error,
  renderStep,
}) {
  return (
    <form onSubmit={onSubmit} className="space-y-6">
      <ProgressBar currentStep={currentStep} totalSteps={totalSteps} />

      <AnimatePresence mode="wait">
        <motion.div
          key={currentStep}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.25 }}
          className="rounded-2xl border border-white/10 bg-black/20 p-4"
        >
          {renderStep(currentStep)}
        </motion.div>
      </AnimatePresence>

      {error ? <p className="rounded-xl border border-rose-400/40 bg-rose-500/10 px-3 py-2 text-sm text-rose-200">{error}</p> : null}

      <div className="flex items-center justify-between">
        <button
          type="button"
          onClick={onBack}
          disabled={loading || currentStep === 1}
          className="rounded-xl border border-white/15 bg-white/5 px-4 py-2 text-sm font-medium text-slate-200 transition hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-50"
        >
          Previous
        </button>

        {currentStep < totalSteps ? (
          <button
            type="button"
            onClick={onNext}
            disabled={loading}
            className="rounded-xl bg-gradient-to-r from-sky-500 to-violet-500 px-5 py-2 text-sm font-semibold text-white shadow-lg transition hover:from-sky-400 hover:to-violet-400"
          >
            Next Step
          </button>
        ) : (
          <button
            type="submit"
            disabled={loading}
            className="rounded-xl bg-gradient-to-r from-emerald-500 to-sky-500 px-5 py-2 text-sm font-semibold text-white shadow-lg transition hover:from-emerald-400 hover:to-sky-400 disabled:opacity-70"
          >
            {loading ? "Generating..." : "Generate Resume"}
          </button>
        )}
      </div>
    </form>
  );
}

export default StepForm;
