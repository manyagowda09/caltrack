const MODES = [
  {
    id: "everyday",
    label: "Everyday",
    tagline: "General nutrition and weight goals",
    detail: "A balanced, nutrition-first dashboard for everyday health.",
  },
  {
    id: "strength",
    label: "Strength",
    tagline: "Gym and strength training",
    detail: "Protein, calories and body weight take the lead.",
  },
  {
    id: "athlete",
    label: "Athlete",
    tagline: "Sports and performance",
    detail: "Calories, carbs and training load, front and center.",
  },
];

export default function ModeSelector({ value, onChange }) {
  return (
    <div className="grid sm:grid-cols-3 gap-4">
      {MODES.map((mode) => {
        const active = value === mode.id;
        return (
          <button
            key={mode.id}
            type="button"
            onClick={() => onChange(mode.id)}
            className={`text-left p-5 rounded-xl border transition-all ${
              active
                ? "border-leaf bg-leaf/5 ring-1 ring-leaf"
                : "border-line bg-card hover:border-ink/30"
            }`}
          >
            <p className="font-display text-lg text-ink">{mode.label}</p>
            <p className="text-sm text-ink/60 mt-1">{mode.tagline}</p>
            <p className="text-xs text-ink/50 mt-3 leading-relaxed">{mode.detail}</p>
          </button>
        );
      })}
    </div>
  );
}

export { MODES };
