import { useEffect, useState } from "react";
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from "recharts";
import { useApp } from "../context/AppContext";
import { useAuth } from "../context/AuthContext";
import { weightApi } from "../services/api";
import ModeSelector from "../components/ModeSelector";
import { ACTIVITY_LEVELS, GOALS } from "../utils/calculations";

export default function Profile() {
  const { profile, calc, setMode } = useApp();
  const { token } = useAuth();

  const [weightHistory, setWeightHistory] = useState([]);
  const [weightInput, setWeightInput] = useState("");
  const [weightError, setWeightError] = useState(null);
  const [loggingWeight, setLoggingWeight] = useState(false);

  useEffect(() => {
    if (!token) return;
    weightApi
      .history(token)
      .then(setWeightHistory)
      .catch(() => setWeightHistory([]));
  }, [token]);

  async function handleLogWeight(e) {
    e.preventDefault();
    if (!weightInput) return;
    setWeightError(null);
    setLoggingWeight(true);
    try {
      const entry = await weightApi.log(token, {
        date: new Date().toISOString().slice(0, 10),
        weight: Number(weightInput),
      });
      setWeightHistory((h) => [...h.filter((e) => e.date.slice(0, 10) !== entry.date.slice(0, 10)), entry]);
      setWeightInput("");
    } catch (err) {
      setWeightError(err.message || "Couldn't log weight — try again.");
    } finally {
      setLoggingWeight(false);
    }
  }

  if (!profile) return null;

  const activity = ACTIVITY_LEVELS.find((a) => a.id === profile.activityLevel);
  const goal = GOALS.find((g) => g.id === profile.goal);
  const chartData = weightHistory.map((w) => ({ label: w.date.slice(5, 10), weight: w.weight }));

  return (
    <div className="max-w-2xl mx-auto px-6 py-10">
      <h1 className="font-display text-3xl text-ink mb-8">Profile</h1>

      <div className="rounded-xl border border-line bg-card p-6 mb-6">
        <p className="text-sm text-ink/50 mb-4">Your details</p>
        <dl className="grid grid-cols-2 gap-y-3 text-sm">
          <dt className="text-ink/50">Age</dt>
          <dd className="text-ink">{profile.age}</dd>
          <dt className="text-ink/50">Sex</dt>
          <dd className="text-ink capitalize">{profile.sex}</dd>
          <dt className="text-ink/50">Height</dt>
          <dd className="text-ink">{profile.height} cm</dd>
          <dt className="text-ink/50">Weight</dt>
          <dd className="text-ink">{profile.weight} kg</dd>
          <dt className="text-ink/50">Activity level</dt>
          <dd className="text-ink">{activity?.label}</dd>
          <dt className="text-ink/50">Goal</dt>
          <dd className="text-ink">{goal?.label}</dd>
          <dt className="text-ink/50">Daily calorie target</dt>
          <dd className="text-ink">{calc?.calorieTarget} cal</dd>
        </dl>
        <p className="text-xs text-ink/40 mt-4">
          Editing height, weight and goals directly isn't wired up yet — re-run onboarding
          to update them for now.
        </p>
      </div>

      <div className="rounded-xl border border-line bg-card p-6 mb-6">
        <p className="text-sm text-ink/50 mb-4">Mode</p>
        <ModeSelector value={profile.mode} onChange={setMode} />
      </div>

      <div className="rounded-xl border border-line bg-card p-6">
        <p className="text-sm text-ink/50 mb-4">Weight tracking</p>

        {chartData.length > 0 && (
          <ResponsiveContainer width="100%" height={180}>
            <LineChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#d9d4c5" />
              <XAxis dataKey="label" stroke="#8a8570" fontSize={12} />
              <YAxis stroke="#8a8570" fontSize={12} domain={["auto", "auto"]} />
              <Tooltip
                contentStyle={{ background: "#fbfaf6", border: "1px solid #d9d4c5", borderRadius: 8, fontSize: 13 }}
              />
              <Line type="monotone" dataKey="weight" stroke="#d99a2b" strokeWidth={2} dot={{ r: 3 }} />
            </LineChart>
          </ResponsiveContainer>
        )}

        <form onSubmit={handleLogWeight} className="flex items-center gap-3 mt-4">
          <input
            type="number"
            step="0.1"
            placeholder="Today's weight (kg)"
            value={weightInput}
            onChange={(e) => setWeightInput(e.target.value)}
            className="input flex-1"
          />
          <button type="submit" disabled={loggingWeight} className="btn-primary disabled:opacity-50">
            {loggingWeight ? "Logging…" : "Log weight"}
          </button>
        </form>
        {weightError && <p className="text-sm text-clay mt-2">{weightError}</p>}
        {chartData.length === 0 && (
          <p className="text-sm text-ink/40 mt-2">Log your weight to start seeing a trend here.</p>
        )}
      </div>
    </div>
  );
}
