// Core nutrition calculation engine.
// Kept centralized and pure so the methodology can change in one place later.
// All values returned are estimates — never present these as medical prescriptions.

export const ACTIVITY_LEVELS = [
  { id: "sedentary", label: "Sedentary", detail: "Little or no exercise", multiplier: 1.2 },
  { id: "light", label: "Lightly Active", detail: "Exercise 1–3 days/week", multiplier: 1.375 },
  { id: "moderate", label: "Moderately Active", detail: "Exercise 3–5 days/week", multiplier: 1.55 },
  { id: "very", label: "Very Active", detail: "Exercise 6–7 days/week", multiplier: 1.725 },
  { id: "extreme", label: "Extremely Active", detail: "Very high physical activity", multiplier: 1.9 },
];

export const GOALS = [
  { id: "lose", label: "Weight Loss", calorieAdjustment: -500 },
  { id: "maintain", label: "Maintenance", calorieAdjustment: 0 },
  { id: "gain", label: "Weight Gain", calorieAdjustment: 350 },
];

/**
 * BMI = weight(kg) / height(m)^2
 * Screening metric only — not a diagnosis of health or body composition.
 */
export function calculateBMI({ weightKg, heightCm }) {
  if (!weightKg || !heightCm) return null;
  const heightM = heightCm / 100;
  const bmi = weightKg / (heightM * heightM);
  return Math.round(bmi * 10) / 10;
}

export function getBMICategory(bmi) {
  if (bmi == null) return null;
  if (bmi < 18.5) return "Underweight";
  if (bmi < 25) return "Moderate";
  if (bmi < 30) return "Overweight";
  return "Higher range";
}

/**
 * Mifflin–St Jeor equation.
 * Male:   10*kg + 6.25*cm - 5*age + 5
 * Female: 10*kg + 6.25*cm - 5*age - 161
 */
export function calculateBMR({ weightKg, heightCm, age, sex }) {
  if (!weightKg || !heightCm || !age || !sex) return null;
  const base = 10 * weightKg + 6.25 * heightCm - 5 * age;
  const bmr = sex === "male" ? base + 5 : base - 161;
  return Math.round(bmr);
}

export function calculateTDEE({ bmr, activityLevel }) {
  if (!bmr || !activityLevel) return null;
  const level = ACTIVITY_LEVELS.find((l) => l.id === activityLevel);
  if (!level) return null;
  return Math.round(bmr * level.multiplier);
}

export function calculateCalorieTarget({ tdee, goal }) {
  if (!tdee || !goal) return null;
  const g = GOALS.find((x) => x.id === goal);
  if (!g) return null;
  return Math.max(1200, Math.round(tdee + g.calorieAdjustment));
}

/** Simple macro split from a calorie target. Adjustable per mode later. */
export function calculateMacroTargets(calorieTarget, mode = "everyday") {
  if (!calorieTarget) return null;

  const splits = {
    everyday: { protein: 0.25, carbs: 0.45, fat: 0.3 },
    strength: { protein: 0.35, carbs: 0.4, fat: 0.25 },
    athlete: { protein: 0.25, carbs: 0.55, fat: 0.2 },
  };
  const split = splits[mode] || splits.everyday;

  return {
    protein: Math.round((calorieTarget * split.protein) / 4),
    carbs: Math.round((calorieTarget * split.carbs) / 4),
    fat: Math.round((calorieTarget * split.fat) / 9),
  };
}

/** Runs the full profile → target pipeline in one call. */
export function runCalculationPipeline(profile) {
  const bmi = calculateBMI(profile);
  const bmr = calculateBMR(profile);
  const tdee = calculateTDEE({ bmr, activityLevel: profile.activityLevel });
  const calorieTarget = calculateCalorieTarget({ tdee, goal: profile.goal });
  const macroTargets = calculateMacroTargets(calorieTarget, profile.mode);

  return { bmi, bmr, tdee, calorieTarget, macroTargets };
}
