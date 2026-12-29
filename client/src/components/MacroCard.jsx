const MACROS = [
  { key: "protein", label: "Protein", unit: "g", color: "bg-leaf" },
  { key: "carbohydrates", label: "Carbs", unit: "g", color: "bg-turmeric" },
  { key: "fat", label: "Fat", unit: "g", color: "bg-clay" },
];

export default function MacroCard({ consumed, targets, emphasize }) {
  return (
    <div className="rounded-xl border border-line bg-card p-6">
      <p className="text-sm text-ink/50 mb-4">Macros</p>
      <div className="space-y-4">
        {MACROS.map((m) => {
          const value = consumed[m.key] || 0;
          const target = targets?.[m.key] || 0;
          const pct = target ? Math.min(100, Math.round((value / target) * 100)) : 0;
          const isEmphasized = emphasize === m.key;

          return (
            <div key={m.key}>
              <div className="flex items-center justify-between text-sm mb-1">
                <span className={isEmphasized ? "font-medium text-ink" : "text-ink/70"}>
                  {m.label}
                </span>
                <span className="text-ink/50">
                  {Math.round(value)} / {Math.round(target)}
                  {m.unit}
                </span>
              </div>
              <div className={`h-1.5 rounded-full bg-line overflow-hidden ${isEmphasized ? "h-2" : ""}`}>
                <div className={`h-full rounded-full ${m.color}`} style={{ width: `${pct}%` }} />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
