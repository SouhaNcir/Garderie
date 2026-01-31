interface Step {
  number: number;
  label: string;
  icon: string;
}

interface StepperProps {
  step: number;
  steps?: Step[];
  orientation?: "horizontal" | "vertical";
}

export default function Stepper({ step, steps: customSteps, orientation = "horizontal" }: StepperProps) {
  const steps = customSteps || [
    { number: 1, label: "Infos enfant", icon: "👶" },
    { number: 2, label: "Santé", icon: "⚕️" },
    { number: 3, label: "Responsables", icon: "👨‍👩‍👧" },
    { number: 4, label: "Documents", icon: "📄" },
  ];

  return (
    <div className="w-full">
      {/* Desktop Stepper */}
      {orientation === "horizontal" ? (
        <div className="hidden md:flex justify-between bg-gradient-to-r from-white to-slate-50 p-6 rounded-xl shadow-sm border border-slate-200">
          {steps.map((s, index) => (
            <div key={s.number} className="flex items-center flex-1">
              <div className="flex flex-col items-center flex-1">
                <div
                  className={`w-14 h-14 rounded-full flex items-center justify-center font-bold text-lg transition-all duration-300 shadow-md ${
                    step > s.number
                      ? "bg-emerald-600 text-white"
                      : step === s.number
                      ? "bg-emerald-500 text-white ring-4 ring-emerald-100 scale-110"
                      : "bg-slate-200 text-slate-600"
                  }`}
                >
                  {step > s.number ? "✓" : s.icon}
                </div>
                <div className="mt-3 text-center">
                  <p
                    className={`font-semibold transition-colors ${
                      step >= s.number
                        ? "text-emerald-600"
                        : "text-slate-600"
                    }`}
                  >
                    {s.label}
                  </p>
                  <p className="text-xs text-slate-500 mt-1">Étape {s.number}</p>
                </div>
              </div>

              {index < steps.length - 1 && (
                <div
                  className={`h-1 flex-1 mx-2 mt-[-2rem] transition-all duration-300 ${
                    step > s.number ? "bg-emerald-600" : "bg-slate-300"
                  }`}
                />
              )}
            </div>
          ))}
        </div>
      ) : (
        <div className="hidden md:flex flex-col gap-4 bg-gradient-to-b from-white to-slate-50 p-6 rounded-xl shadow-sm border border-slate-200">
          {steps.map((s, index) => (
            <div key={s.number} className="flex items-start gap-3">
              <div className="flex flex-col items-center">
                <div
                  className={`w-12 h-12 rounded-full flex items-center justify-center font-bold text-lg transition-all duration-300 shadow-md ${
                    step > s.number
                      ? "bg-emerald-600 text-white"
                      : step === s.number
                      ? "bg-emerald-500 text-white ring-4 ring-emerald-100"
                      : "bg-slate-200 text-slate-600"
                  }`}
                >
                  {step > s.number ? "✓" : s.icon}
                </div>
                {index < steps.length - 1 && (
                  <div
                    className={`w-px flex-1 mt-2 mb-[-2px] transition-all duration-300 ${
                      step > s.number ? "bg-emerald-500" : "bg-slate-300"
                    }`}
                  />
                )}
              </div>
              <div>
                <p
                  className={`font-semibold ${
                    step >= s.number ? "text-emerald-700" : "text-slate-700"
                  }`}
                >
                  {s.label}
                </p>
                <p className="text-xs text-slate-500">Étape {s.number}</p>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Mobile Stepper */}
      <div className="md:hidden bg-gradient-to-r from-white to-slate-50 p-4 rounded-xl shadow-sm border border-slate-200">
        <div className="flex items-center justify-between mb-4">
          <div className="text-center">
            <p className="text-2xl">{steps[step - 1]?.icon}</p>
            <p className="font-bold text-slate-900 text-sm mt-1">
              {steps[step - 1]?.label}
            </p>
            <p className="text-xs text-slate-500">
              Étape {step} / {steps.length}
            </p>
          </div>
          <div className="w-20 h-2 bg-slate-300 rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-emerald-500 to-emerald-600 transition-all duration-300"
              style={{ width: `${(step / steps.length) * 100}%` }}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
