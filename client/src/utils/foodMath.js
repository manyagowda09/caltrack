/** Scales a food's macros for a given quantity multiplier (relative to 1 serving). */
export function scaleFood(food, quantity) {
  const q = Number(quantity) || 0;
  return {
    calories: Math.round(food.calories * q),
    protein: Math.round(food.protein * q * 10) / 10,
    carbohydrates: Math.round(food.carbohydrates * q * 10) / 10,
    fat: Math.round(food.fat * q * 10) / 10,
  };
}
