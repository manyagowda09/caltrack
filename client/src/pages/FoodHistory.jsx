import { useEffect, useState } from "react";
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from "recharts";
import { useAuth } from "../context/AuthContext";
import { dashboardApi } from "../services/api";

function lastNDates(n) {
  return Array.from({ length: n }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (n - 1 - i));
    return d.toISOString().slice(0, 10);
  });
}

const MEAL_LABELS = { breakfast: "Breakfast", lunch: "Lunch", dinner: "Dinner", snacks: "Snacks" };

export default function FoodHistory() {
  const { token } = useAuth();
  const dates = lastNDates(7);
  const [selectedDate, setSelectedDate] = useState(dates[dates.length - 1]);
  const [trend, setTrend] = useState([]);
  const [trendLoading, setTrendLoading] = useState(true);
  const [dayData, setDayData] = useState(null);
  const [dayLoading, setDayLoading] = useState(true);

  useEffect(() => {
    let active = true;
    setTrendLoading(true);
    Promise.all(
      dates.map((d) =>
        dashboardApi
          .get(token, d)
          .catch(() => ({ date: d, totals: { calories: 0 } }))
      )
    ).then((results) => {
      if (!active) return;
      setTrend(results.map((r) => ({ label: r.date.slice(5), calories: Math.round(r.totals.calories) })));
      setTrendLoading(false);
    });
    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  useEffect(() => {
    let active = true;
    setDayLoading(true);
    dashboardApi
      .get(token, selectedDate)
      .then((d) => active && setDayData(d))
      .catch(() => active && setDayData(null))
      .finally(() => active && setDayLoading(false));
    return () => {
      active = false;
    };
  }, [token, selectedDate]);

  const items = (dayData?.meals || []).flatMap((m) =>
    m.items.map((i) => ({ ...i, mealType: m.mealType }))
  );

  return (
    <div className="max-w-2xl mx-auto px-6 py-10">
      <h1 className="font-display text-3xl text-ink mb-1">History</h1>
      <p className="text-sm text-ink/50 mb-8">
        Last 7 days of logged calories, plus a day-by-day breakdown.
      </p>

      <div className="rounded-xl border border-line bg-card p-6 mb-6">
        <p className="text-sm text-ink/50 mb-4">Calories, last 7 days</p>
        {trendLoading ? (
          <p className="text-sm text-ink/40 py-10 text-center">Loading…</p>
        ) : (
          <ResponsiveContainer width="100%" height={200}>
            <LineChart data={trend}>
              <CartesianGrid strokeDasharray="3 3" stroke="#d9d4c5" />
              <XAxis dataKey="label" stroke="#8a8570" fontSize={12} />
              <YAxis stroke="#8a8570" fontSize={12} />
              <Tooltip
                contentStyle={{ background: "#fbfaf6", border: "1px solid #d9d4c5", borderRadius: 8, fontSize: 13 }}
              />
              <Line type="monotone" dataKey="calories" stroke="#35603f" strokeWidth={2} dot={{ r: 3 }} />
            </LineChart>
          </ResponsiveContainer>
        )}
      </div>

      <div className="rounded-xl border border-line bg-card p-6">
        <div className="flex items-center justify-between mb-4">
          <select
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            className="input w-auto"
          >
            {dates.map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </select>
          {dayData && <p className="text-sm text-ink/50">{Math.round(dayData.totals.calories)} cal</p>}
        </div>

        {dayLoading ? (
          <p className="text-sm text-ink/40 py-6 text-center">Loading…</p>
        ) : items.length === 0 ? (
          <p className="text-sm text-ink/40 py-6 text-center">Nothing logged this day.</p>
        ) : (
          <ul className="divide-y divide-line">
            {items.map((item) => (
              <li key={item.id} className="flex items-center justify-between py-3 text-sm">
                <span className="text-ink/80">
                  {item.foodName}{" "}
                  <span className="text-ink/40 capitalize">· {MEAL_LABELS[item.mealType]}</span>
                </span>
                <span className="text-ink/60">{Math.round(item.calories)} cal</span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
