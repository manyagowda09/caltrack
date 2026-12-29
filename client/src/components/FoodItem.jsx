import { useState } from "react";
import { scaleFood } from "../utils/foodMath";

export default function FoodItem({ food, onAdd, isSaved, onToggleSave }) {
  const [quantity, setQuantity] = useState(1);
  const scaled = scaleFood(food, quantity);

  return (
    <div className="flex items-center justify-between gap-4 py-4 border-b border-line last:border-b-0">
      <div className="min-w-0">
        <p className="text-ink font-medium truncate">{food.name}</p>
        <p className="text-xs text-ink/50 mt-0.5">
          {food.cuisine} · {food.servingSize} {food.servingUnit} · {food.calories} cal
        </p>
      </div>

      <div className="flex items-center gap-3 shrink-0">
        <button
          type="button"
          onClick={() => onToggleSave(food)}
          className={`text-lg leading-none ${isSaved ? "text-turmeric" : "text-ink/25 hover:text-ink/50"}`}
          aria-label={isSaved ? "Remove from saved foods" : "Save food"}
          title={isSaved ? "Saved" : "Save"}
        >
          ★
        </button>

        <input
          type="number"
          min="0.25"
          step="0.25"
          value={quantity}
          onChange={(e) => setQuantity(e.target.value)}
          className="w-16 border border-line rounded-lg px-2 py-1 text-sm text-center"
        />

        <button
          type="button"
          onClick={() => onAdd(food, Number(quantity) || 0, scaled)}
          className="text-sm bg-leaf text-white px-3 py-1.5 rounded-lg hover:bg-leaf-dark transition-colors"
        >
          Add · {scaled.calories} cal
        </button>
      </div>
    </div>
  );
}
