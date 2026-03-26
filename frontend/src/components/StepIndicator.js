function StepIndicator({ currentStep, totalSteps }) {
  return (
    <div className="mb-6 flex items-center gap-2">
      {Array.from({ length: totalSteps }).map((_, index) => {
        const isDone = index + 1 <= currentStep;
        return (
          <div key={index} className="flex items-center gap-2">
            <div
              className={`h-8 w-8 rounded-full text-center text-sm leading-8 font-semibold ${
                isDone ? "bg-brand-600 text-white" : "bg-brand-100 text-brand-700"
              }`}
            >
              {index + 1}
            </div>
            {index + 1 < totalSteps && <div className="h-1 w-8 rounded bg-brand-200" />}
          </div>
        );
      })}
    </div>
  );
}

export default StepIndicator;
