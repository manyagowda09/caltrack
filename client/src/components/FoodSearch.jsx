import { useEffect, useState } from "react";
import { foodApi } from "../services/api";
import FoodItem from "./FoodItem";
import { useApp } from "../context/AppContext";

const TABS = [
  { id: "search", label: "Search" },
  { id: "regional", label: "Indian Foods" },
  { id: "recent", label: "Recent" },
  { id: "saved", label: "Saved" },
];

export default function FoodSearch({ onAdd }) {
  const { savedFoods, recentFoods, toggleSavedFood } = useApp();
  const [tab, setTab] = useState("search");
  const [query, setQuery] = useState("");
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [errored, setErrored] = useState(false);

  useEffect(() => {
    if (tab === "recent") return setResults(recentFoods);
    if (tab === "saved") return setResults(savedFoods);

    let active = true;
    setLoading(true);
    setErrored(false);

    const run = async () => {
      try {
        const data =
          tab === "regional"
            ? await foodApi.bySource("regional")
            : query
            ? await foodApi.search(query)
            : await foodApi.bySource("seed"); // default browse list before typing
        if (active) setResults(data);
      } catch {
        if (active) setErrored(true);
      } finally {
        if (active) setLoading(false);
      }
    };

    // Debounce free-text search so we're not firing a request per keystroke.
    const delay = tab === "search" && query ? 300 : 0;
    const t = setTimeout(run, delay);
    return () => {
      active = false;
      clearTimeout(t);
    };
  }, [tab, query, recentFoods, savedFoods]);

  const isSaved = (food) => savedFoods.some((f) => f.id === food.id);

  return (
    <div>
      <div className="flex items-center gap-1 border-b border-line mb-4">
        {TABS.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`px-3 py-2 text-sm border-b-2 -mb-px transition-colors ${
              tab === t.id
                ? "border-leaf text-leaf-dark font-medium"
                : "border-transparent text-ink/50 hover:text-ink"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === "search" && (
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search foods — rice, egg, dosa…"
          className="w-full border border-line rounded-lg px-4 py-2.5 mb-4 text-sm focus:outline-none focus:ring-1 focus:ring-leaf"
        />
      )}

      {loading ? (
        <p className="text-sm text-ink/40 py-6 text-center">Searching…</p>
      ) : errored ? (
        <p className="text-sm text-clay py-6 text-center">
          Couldn't reach the food database. Check that the API server is running.
        </p>
      ) : results.length === 0 ? (
        <p className="text-sm text-ink/40 py-6 text-center">
          {tab === "saved"
            ? "No saved foods yet — tap the star on a food to save it."
            : tab === "recent"
            ? "Foods you log will show up here."
            : "No foods found."}
        </p>
      ) : (
        <div>
          {results.map((food) => (
            <FoodItem
              key={food.id}
              food={food}
              onAdd={onAdd}
              isSaved={isSaved(food)}
              onToggleSave={toggleSavedFood}
            />
          ))}
        </div>
      )}
    </div>
  );
}
