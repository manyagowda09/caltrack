export default function CalorieCard({ target, consumed }) {
  const remaining = Math.max(0, Math.round(target - consumed));
  const pct = target ? Math.min(100, Math.round((consumed / target) * 100)) : 0;
  const over = consumed > target;

  return (
    <div className="rounded-xl border border-line bg-card p-6">
      <div className="flex items-baseline justify-between flex-wrap gap-4">
        <div>
          <p className="text-sm text-ink/50">Calories remaining today</p>
          <p className="font-display text-5xl text-ink mt-1">
            {over ? 0 : remaining.toLocaleString()}
          </p>
          {over && (
            <p className="text-sm text-clay mt-1">
              {Math.round(consumed - target).toLocaleString()} over target
            </p>
          )}
        </div>
        <div className="text-right text-sm text-ink/60 space-y-1">
          <p>
            Target <span className="text-ink font-medium">{Math.round(target).toLocaleString()}</span>
          </p>
          <p>
            Consumed <span className="text-ink font-medium">{Math.round(consumed).toLocaleString()}</span>
          </p>
        </div>
      </div>

      <div className="mt-5 h-2 rounded-full bg-line overflow-hidden">
        <div
          className={`h-full rounded-full transition-all ${over ? "bg-clay" : "bg-turmeric"}`}
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}
