import { useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useApp } from "../context/AppContext";
import FoodSearch from "../components/FoodSearch";

const MEAL_TYPES = [
  { id: "breakfast", label: "Breakfast" },
  { id: "lunch", label: "Lunch" },
  { id: "dinner", label: "Dinner" },
  { id: "snacks", label: "Snacks" },
];

export default function AddFood() {
  const { logFood } = useApp();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const [mealType, setMealType] = useState(params.get("meal") || "breakfast");
  const [confirmation, setConfirmation] = useState(null);
  const [error, setError] = useState(null);

  async function handleAdd(food, quantity) {
    setError(null);
    try {
      await logFood(mealType, food, quantity);
      setConfirmation(`${food.name} added to ${mealType}.`);
      setTimeout(() => setConfirmation(null), 2000);
    } catch (err) {
      setError(err.message || "Couldn't log that food — try again.");
    }
  }

  return (
    <div className="max-w-2xl mx-auto px-6 py-10">
      <div className="flex items-center justify-between mb-6">
        <h1 className="font-display text-3xl text-ink">Add Food</h1>
        <button type="button" onClick={() => navigate("/dashboard")} className="text-sm text-ink/50 hover:text-ink">
          Done
        </button>
      </div>

      <div className="flex items-center gap-2 mb-6">
        {MEAL_TYPES.map((m) => (
          <button
            key={m.id}
            type="button"
            onClick={() => setMealType(m.id)}
            className={`px-3.5 py-1.5 rounded-full text-sm border transition-colors ${
              mealType === m.id
                ? "bg-leaf text-white border-leaf"
                : "border-line text-ink/60 hover:border-ink/30"
            }`}
          >
            {m.label}
          </button>
        ))}
      </div>

      {confirmation && (
        <div className="mb-4 text-sm bg-leaf/10 text-leaf-dark rounded-lg px-4 py-2.5">
          {confirmation}
        </div>
      )}
      {error && (
        <div className="mb-4 text-sm bg-clay-light text-clay rounded-lg px-4 py-2.5">{error}</div>
      )}

      <div className="rounded-xl border border-line bg-card p-6">
        <FoodSearch onAdd={handleAdd} />
      </div>
    </div>
  );
}
