// Mirrors client/src/utils/calculations.js so the server can compute
// daily_calorie_target on profile save. Kept in one place per the spec's
// rule that the methodology should be changeable from a single module —
// once the frontend calls this API instead of computing locally, this
// file becomes the single source of truth.

export const ACTIVITY_MULTIPLIERS = {
  sedentary: 1.2,
  light: 1.375,
  moderate: 1.55,
  very: 1.725,
  extreme: 1.9,
};

export const GOAL_ADJUSTMENTS = {
  lose: -500,
  maintain: 0,
  gain: 350,
};

export function calculateBMI({ weight, height }) {
  if (!weight || !height) return null;
  const heightM = height / 100;
  return Math.round((weight / (heightM * heightM)) * 10) / 10;
}

export function calculateBMR({ weight, height, age, sex }) {
  if (!weight || !height || !age || !sex) return null;
  const base = 10 * weight + 6.25 * height - 5 * age;
  return Math.round(sex === "male" ? base + 5 : base - 161);
}

export function calculateTDEE({ bmr, activityLevel }) {
  const multiplier = ACTIVITY_MULTIPLIERS[activityLevel];
  if (!bmr || !multiplier) return null;
  return Math.round(bmr * multiplier);
}

export function calculateCalorieTarget({ tdee, goal }) {
  const adjustment = GOAL_ADJUSTMENTS[goal];
  if (!tdee || adjustment === undefined) return null;
  return Math.max(1200, Math.round(tdee + adjustment));
}

export function runCalculationPipeline(profile) {
  const bmi = calculateBMI(profile);
  const bmr = calculateBMR(profile);
  const tdee = calculateTDEE({ bmr, activityLevel: profile.activityLevel });
  const dailyCalorieTarget = calculateCalorieTarget({ tdee, goal: profile.goal });
  return { bmi, bmr, tdee, dailyCalorieTarget };
}
