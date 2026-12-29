import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { useAuth } from "./AuthContext";
import { profileApi, mealApi, dashboardApi, userApi } from "../services/api";
import { runCalculationPipeline } from "../utils/calculations";

const AppContext = createContext(null);

const MEAL_TYPES = ["breakfast", "lunch", "dinner", "snacks"];

function todayISO() {
  return new Date().toISOString().slice(0, 10);
}

export function AppProvider({ children }) {
  const { token, user, isAuthenticated, updateUser } = useAuth();

  const [profile, setProfile] = useState(null); // backend Profile row (age/sex/height/weight/goal/activityLevel/dailyCalorieTarget)
  const [profileLoading, setProfileLoading] = useState(true);
  const [dashboard, setDashboard] = useState(null); // { date, calorieTarget, totals, meals }
  const [dashboardLoading, setDashboardLoading] = useState(true);

  // Saved/recent foods have no backend model (by design, see client
  // README) — they live only in this session's memory.
  const [savedFoods, setSavedFoods] = useState([]);
  const [recentFoods, setRecentFoods] = useState([]);

  const date = todayISO();

  const refreshProfile = useCallback(async () => {
    if (!token) return;
    setProfileLoading(true);
    try {
      const p = await profileApi.get(token);
      setProfile(p);
    } catch (err) {
      if (err.status === 404) setProfile(null);
      else console.error("Failed to load profile:", err.message);
    } finally {
      setProfileLoading(false);
    }
  }, [token]);

  const refreshDashboard = useCallback(async () => {
    if (!token) return;
    setDashboardLoading(true);
    try {
      const d = await dashboardApi.get(token, date);
      setDashboard(d);
    } catch (err) {
      console.error("Failed to load dashboard:", err.message);
    } finally {
      setDashboardLoading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token, date]);

  useEffect(() => {
    if (isAuthenticated) {
      refreshProfile();
      refreshDashboard();
    } else {
      setProfile(null);
      setDashboard(null);
      setProfileLoading(false);
      setDashboardLoading(false);
    }
  }, [isAuthenticated, refreshProfile, refreshDashboard]);

  // BMI/BMR/TDEE/macro targets are pure functions of profile data, so they
  // stay computed client-side; the authoritative calorie target is whatever
  // the backend stored (same formula, but this keeps the two from ever
  // silently drifting apart).
  const calc = useMemo(() => {
    if (!profile) return null;
    const pipeline = runCalculationPipeline({
      age: profile.age,
      sex: profile.sex,
      heightCm: profile.height,
      weightKg: profile.weight,
      activityLevel: profile.activityLevel,
      goal: profile.goal,
      mode: user?.mode || "everyday",
    });
    return {
      ...pipeline,
      calorieTarget: profile.dailyCalorieTarget ?? pipeline.calorieTarget,
    };
  }, [profile, user?.mode]);

  // Merge backend profile fields with the user's mode (mode lives on User,
  // not Profile) into the single "profile" shape pages expect.
  const mergedProfile = useMemo(() => {
    if (!profile) return null;
    return { ...profile, mode: user?.mode || "everyday" };
  }, [profile, user?.mode]);

  const meals = useMemo(() => {
    const grouped = { breakfast: [], lunch: [], dinner: [], snacks: [] };
    (dashboard?.meals || []).forEach((meal) => {
      grouped[meal.mealType] = meal.items.map((item) => ({
        id: item.id,
        name: item.foodName,
        servingUnit: item.servingUnit || "",
        quantity: item.quantity,
        calories: item.calories,
        protein: item.protein,
        carbohydrates: item.carbohydrates,
        fat: item.fat,
      }));
    });
    return grouped;
  }, [dashboard]);

  const dailyTotals = dashboard?.totals || { calories: 0, protein: 0, carbohydrates: 0, fat: 0 };

  async function completeOnboarding(data) {
    const saved = await profileApi.upsert(token, {
      age: data.age,
      sex: data.sex,
      height: data.heightCm,
      weight: data.weightKg,
      goal: data.goal,
      activityLevel: data.activityLevel,
    });

    if (data.mode && data.mode !== user?.mode) {
      const updated = await userApi.updateMode(token, data.mode);
      updateUser({ mode: updated.mode });
    }

    setProfile(saved);
    await refreshDashboard();
  }

  async function setMode(mode) {
    const updated = await userApi.updateMode(token, mode);
    updateUser({ mode: updated.mode });
  }

  async function logFood(mealType, food, quantity) {
    await mealApi.addItem(token, { date, mealType, foodId: food.id, quantity });

    setRecentFoods((r) => [food, ...r.filter((f) => f.id !== food.id)].slice(0, 8));
    await refreshDashboard();
  }

  async function removeMealItem(_mealType, entryId) {
    await mealApi.removeItem(token, entryId);
    await refreshDashboard();
  }

  function toggleSavedFood(food) {
    setSavedFoods((s) => {
      const exists = s.some((f) => f.id === food.id);
      return exists ? s.filter((f) => f.id !== food.id) : [...s, food];
    });
  }

  const value = {
    profile: mergedProfile,
    profileLoading,
    dashboardLoading,
    calc,
    meals,
    dailyTotals,
    savedFoods,
    recentFoods,
    completeOnboarding,
    setMode,
    logFood,
    removeMealItem,
    toggleSavedFood,
    refreshDashboard,
    MEAL_TYPES,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used within AppProvider");
  return ctx;
}
