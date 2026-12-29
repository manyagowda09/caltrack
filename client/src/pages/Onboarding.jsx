import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useApp } from "../context/AppContext";
import { ACTIVITY_LEVELS, GOALS } from "../utils/calculations";
import ModeSelector from "../components/ModeSelector";

const STEPS = ["About you", "Activity & goal", "Choose your mode"];

export default function Onboarding() {
  const { completeOnboarding } = useApp();
  const navigate = useNavigate();
  const [step, setStep] = useState(0);
  const [form, setForm] = useState({
    age: "",
    sex: "female",
    heightCm: "",
    weightKg: "",
    activityLevel: "moderate",
    goal: "maintain",
    mode: "everyday",
  });

  function update(field, value) {
    setForm((f) => ({ ...f, [field]: value }));
  }

  function next() {
    setStep((s) => Math.min(STEPS.length - 1, s + 1));
  }
  function back() {
    setStep((s) => Math.max(0, s - 1));
  }

  const [submitError, setSubmitError] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  async function finish() {
    setSubmitError(null);
    setSubmitting(true);
    try {
      await completeOnboarding({
        ...form,
        age: Number(form.age),
        heightCm: Number(form.heightCm),
        weightKg: Number(form.weightKg),
      });
      navigate("/dashboard");
    } catch (err) {
      setSubmitError(err.message || "Couldn't save your profile — try again.");
    } finally {
      setSubmitting(false);
    }
  }

  const step1Valid = form.age && form.heightCm && form.weightKg;

  return (
    <div className="max-w-xl mx-auto px-6 py-16">
      <div className="flex items-center gap-2 mb-10">
        {STEPS.map((label, i) => (
          <div key={label} className="flex-1">
            <div className={`h-1 rounded-full ${i <= step ? "bg-leaf" : "bg-line"}`} />
            <p className={`text-xs mt-2 ${i === step ? "text-ink" : "text-ink/40"}`}>{label}</p>
          </div>
        ))}
      </div>

      {step === 0 && (
        <div className="space-y-5">
          <h2 className="font-display text-2xl text-ink">Tell us about you</h2>
          <p className="text-sm text-ink/50">
            This powers your BMI, BMR and calorie estimates — nothing here is a medical
            diagnosis, just a starting point.
          </p>

          <div className="grid grid-cols-2 gap-4">
            <Field label="Age">
              <input
                type="number"
                value={form.age}
                onChange={(e) => update("age", e.target.value)}
                className="input"
                placeholder="28"
              />
            </Field>
            <Field label="Sex">
              <select value={form.sex} onChange={(e) => update("sex", e.target.value)} className="input">
                <option value="female">Female</option>
                <option value="male">Male</option>
              </select>
            </Field>
            <Field label="Height (cm)">
              <input
                type="number"
                value={form.heightCm}
                onChange={(e) => update("heightCm", e.target.value)}
                className="input"
                placeholder="165"
              />
            </Field>
            <Field label="Weight (kg)">
              <input
                type="number"
                value={form.weightKg}
                onChange={(e) => update("weightKg", e.target.value)}
                className="input"
                placeholder="60"
              />
            </Field>
          </div>

          <button
            type="button"
            disabled={!step1Valid}
            onClick={next}
            className="btn-primary disabled:opacity-40 disabled:cursor-not-allowed"
          >
            Continue
          </button>
        </div>
      )}

      {step === 1 && (
        <div className="space-y-5">
          <h2 className="font-display text-2xl text-ink">Activity & goal</h2>

          <Field label="Activity level">
            <select
              value={form.activityLevel}
              onChange={(e) => update("activityLevel", e.target.value)}
              className="input"
            >
              {ACTIVITY_LEVELS.map((l) => (
                <option key={l.id} value={l.id}>
                  {l.label} — {l.detail}
                </option>
              ))}
            </select>
          </Field>

          <Field label="Goal">
            <select value={form.goal} onChange={(e) => update("goal", e.target.value)} className="input">
              {GOALS.map((g) => (
                <option key={g.id} value={g.id}>
                  {g.label}
                </option>
              ))}
            </select>
          </Field>

          <div className="flex gap-3">
            <button type="button" onClick={back} className="btn-secondary">
              Back
            </button>
            <button type="button" onClick={next} className="btn-primary">
              Continue
            </button>
          </div>
        </div>
      )}

      {step === 2 && (
        <div className="space-y-5">
          <h2 className="font-display text-2xl text-ink">Choose your mode</h2>
          <p className="text-sm text-ink/50">
            You can switch this later from your profile — it just changes what your
            dashboard emphasizes.
          </p>
          <ModeSelector value={form.mode} onChange={(mode) => update("mode", mode)} />

          {submitError && <p className="text-sm text-clay">{submitError}</p>}

          <div className="flex gap-3 pt-2">
            <button type="button" onClick={back} className="btn-secondary">
              Back
            </button>
            <button type="button" onClick={finish} disabled={submitting} className="btn-primary disabled:opacity-50">
              {submitting ? "Saving…" : "Finish setup"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

function Field({ label, children }) {
  return (
    <label className="block">
      <span className="text-xs text-ink/50 mb-1 block">{label}</span>
      {children}
    </label>
  );
}
