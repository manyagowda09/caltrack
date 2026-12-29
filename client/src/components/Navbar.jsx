import { NavLink, useNavigate } from "react-router-dom";
import { useApp } from "../context/AppContext";
import { useAuth } from "../context/AuthContext";

const links = [
  { to: "/dashboard", label: "Dashboard" },
  { to: "/add-food", label: "Add Food" },
  { to: "/history", label: "History" },
  { to: "/profile", label: "Profile" },
];

export default function Navbar() {
  const { profile } = useApp();
  const { isAuthenticated, user, logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate("/");
  }

  return (
    <header className="border-b border-line bg-paper/95 backdrop-blur sticky top-0 z-10">
      <div className="max-w-5xl mx-auto flex items-center justify-between px-6 py-4">
        <NavLink to="/dashboard" className="font-display text-xl text-ink tracking-tight">
          CalTrack
        </NavLink>

        {isAuthenticated && (
          <nav className="flex items-center gap-6 text-sm">
            {links.map((l) => (
              <NavLink
                key={l.to}
                to={l.to}
                className={({ isActive }) =>
                  `pb-1 border-b-2 transition-colors ${
                    isActive
                      ? "border-leaf text-leaf-dark font-medium"
                      : "border-transparent text-ink/60 hover:text-ink"
                  }`
                }
              >
                {l.label}
              </NavLink>
            ))}
            {profile && (
              <span className="text-xs uppercase tracking-wide bg-leaf/10 text-leaf-dark px-2.5 py-1 rounded-full">
                {profile.mode}
              </span>
            )}
            <span className="text-ink/40">|</span>
            <span className="text-ink/50 text-sm">{user?.name}</span>
            <button type="button" onClick={handleLogout} className="text-ink/50 hover:text-clay">
              Log out
            </button>
          </nav>
        )}
      </div>
    </header>
  );
}
