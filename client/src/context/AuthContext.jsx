import { createContext, useContext, useEffect, useState } from "react";
import { authApi, ApiError } from "../services/api";

const AuthContext = createContext(null);

const TOKEN_KEY = "caltrack_token";
const USER_KEY = "caltrack_user";

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem(TOKEN_KEY));
  const [user, setUser] = useState(() => {
    const stored = localStorage.getItem(USER_KEY);
    return stored ? JSON.parse(stored) : null;
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // If a token was restored from a previous session, confirm it's still
  // valid and refresh the user record.
  useEffect(() => {
    if (!token) return;
    authApi
      .me(token)
      .then((freshUser) => persist(token, freshUser))
      .catch(() => clearSession());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function persist(nextToken, nextUser) {
    localStorage.setItem(TOKEN_KEY, nextToken);
    localStorage.setItem(USER_KEY, JSON.stringify(nextUser));
    setToken(nextToken);
    setUser(nextUser);
  }

  function clearSession() {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    setToken(null);
    setUser(null);
  }

  // Merge a partial update (e.g. { mode }) into the cached user record
  // without a full re-fetch — used after PATCH /api/users/me.
  function updateUser(partial) {
    setUser((prev) => {
      const next = { ...prev, ...partial };
      localStorage.setItem(USER_KEY, JSON.stringify(next));
      return next;
    });
  }

  async function register(name, email, password, mode) {
    setLoading(true);
    setError(null);
    try {
      const { token: newToken, user: newUser } = await authApi.register(name, email, password, mode);
      persist(newToken, newUser);
      return newUser;
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Something went wrong. Try again.");
      throw err;
    } finally {
      setLoading(false);
    }
  }

  async function login(email, password) {
    setLoading(true);
    setError(null);
    try {
      const { token: newToken, user: newUser } = await authApi.login(email, password);
      persist(newToken, newUser);
      return newUser;
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Something went wrong. Try again.");
      throw err;
    } finally {
      setLoading(false);
    }
  }

  function logout() {
    clearSession();
  }

  const value = {
    token,
    user,
    isAuthenticated: Boolean(token && user),
    loading,
    error,
    register,
    login,
    logout,
    updateUser,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
