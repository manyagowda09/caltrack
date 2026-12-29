import { Link } from "react-router-dom";
import { useApp } from "../context/AppContext";
import CalorieCard from "../components/CalorieCard";
import MacroCard from "../components/MacroCard";
import MealCard from "../components/MealCard";
import { getBMICategory } from "../utils/calculations";

const MODE_COPY = {
  everyday: {
    heading: "Today's nutrition",
    emphasize: null,
    note: "A balanced look at calories and macros for the day.",
  },
  strength: {
    heading: "Today's training nutrition",
    emphasize: "protein",
    note: "Protein and calories are what drive strength progress — they're front and center.",
  },
  athlete: {
    heading: "Today's performance fuel",
    emphasize: "carbohydrates",
    note: "Carb availability and total calories matter most for training and competing.",
  },
};

export default function Dashboard() {
  const { profile, calc, meals, dailyTotals, removeMealItem, MEAL_TYPES, profileLoading } = useApp();

  if (profileLoading) {
    return (
      <div className="max-w-md mx-auto px-6 py-24 text-center">
        <p className="text-ink/40">Loading your dashboard…</p>
      </div>
    );
  }

  if (!profile || !calc) {
    return (
      <div className="max-w-md mx-auto px-6 py-24 text-center">
        <p className="text-ink/60">Let's set up your profile first.</p>
        <Link to="/onboarding" className="btn-primary inline-block mt-4">
          Start onboarding
        </Link>
      </div>
    );
  }

  const copy = MODE_COPY[profile.mode] || MODE_COPY.everyday;
  const bmiCategory = getBMICategory(calc.bmi);

  return (
    <div className="max-w-5xl mx-auto px-6 py-10">
      <div className="flex items-center justify-between flex-wrap gap-4 mb-8">
        <div>
          <h1 className="font-display text-3xl text-ink">{copy.heading}</h1>
          <p className="text-sm text-ink/50 mt-1">{copy.note}</p>
        </div>
        <Link to="/add-food" className="btn-primary">
          + Add Food
        </Link>
      </div>

      <div className="grid md:grid-cols-3 gap-6 mb-8">
        <div className="md:col-span-2">
          <CalorieCard target={calc.calorieTarget} consumed={dailyTotals.calories} />
        </div>
        <div className="rounded-xl border border-line bg-card p-6">
          <p className="text-sm text-ink/50">BMI (screening only)</p>
          <p className="font-display text-3xl text-ink mt-1">{calc.bmi}</p>
          <p className="text-sm text-ink/50 mt-1">{bmiCategory}</p>
          <div className="mt-4 pt-4 border-t border-line text-sm text-ink/60 space-y-1">
            <p>
              BMR <span className="text-ink font-medium">{calc.bmr} cal</span>
            </p>
            <p>
              TDEE <span className="text-ink font-medium">{calc.tdee} cal</span>
            </p>
          </div>
        </div>
      </div>

      <div className="grid md:grid-cols-3 gap-6">
        <div className="md:col-span-2 rounded-xl border border-line bg-card p-6">
          <p className="text-sm text-ink/50 mb-1">Meals today</p>
          {MEAL_TYPES.map((type) => (
            <MealCard key={type} mealType={type} items={meals[type]} onRemove={removeMealItem} />
          ))}
        </div>

        <MacroCard
          consumed={dailyTotals}
          targets={calc.macroTargets}
          emphasize={copy.emphasize}
        />
      </div>
    </div>
  );
}
