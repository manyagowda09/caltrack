import { Link } from "react-router-dom";

const MEAL_LABELS = {
  breakfast: "Breakfast",
  lunch: "Lunch",
  dinner: "Dinner",
  snacks: "Snacks",
};

export default function MealCard({ mealType, items, onRemove }) {
  const total = items.reduce((sum, i) => sum + i.calories, 0);

  return (
    <div className="border-b border-line py-5 last:border-b-0">
      <div className="flex items-center justify-between">
        <h3 className="font-display text-lg text-ink">{MEAL_LABELS[mealType]}</h3>
        <div className="flex items-center gap-3">
          <span className="text-sm text-ink/50">{Math.round(total)} cal</span>
          <Link
            to={`/add-food?meal=${mealType}`}
            className="text-sm text-leaf-dark hover:underline"
          >
            + Add food
          </Link>
        </div>
      </div>

      {items.length === 0 ? (
        <p className="text-sm text-ink/40 mt-2">Nothing logged yet.</p>
      ) : (
        <ul className="mt-3 space-y-2">
          {items.map((item) => (
            <li key={item.id} className="flex items-center justify-between text-sm">
              <span className="text-ink/80">
                {item.name}{" "}
                <span className="text-ink/40">
                  · {item.quantity} × {item.servingUnit}
                </span>
              </span>
              <span className="flex items-center gap-3">
                <span className="text-ink/60">{Math.round(item.calories)} cal</span>
                <button
                  type="button"
                  onClick={() => onRemove(mealType, item.id)}
                  className="text-ink/30 hover:text-clay transition-colors"
                  aria-label={`Remove ${item.name}`}
                >
                  ×
                </button>
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
