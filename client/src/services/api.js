const API_URL = import.meta.env.VITE_API_URL || "http://localhost:4000/api";

class ApiError extends Error {
  constructor(message, status) {
    super(message);
    this.status = status;
  }
}

async function request(path, { method = "GET", body, token } = {}) {
  const headers = { "Content-Type": "application/json" };
  if (token) headers.Authorization = `Bearer ${token}`;

  const res = await fetch(`${API_URL}${path}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });

  if (res.status === 204) return null;

  const isJson = res.headers.get("content-type")?.includes("application/json");
  const data = isJson ? await res.json() : null;

  if (!res.ok) {
    throw new ApiError(data?.error || `Request failed (${res.status})`, res.status);
  }
  return data;
}

export const authApi = {
  register: (name, email, password, mode) =>
    request("/auth/register", { method: "POST", body: { name, email, password, mode } }),
  login: (email, password) =>
    request("/auth/login", { method: "POST", body: { email, password } }),
  me: (token) => request("/users/me", { token }),
};

export const userApi = {
  updateMode: (token, mode) => request("/users/me", { method: "PATCH", body: { mode }, token }),
};

export const profileApi = {
  get: (token) => request("/profiles", { token }),
  upsert: (token, data) => request("/profiles", { method: "PUT", body: data, token }),
};

export const foodApi = {
  search: (q) => request(`/foods/search?q=${encodeURIComponent(q)}`),
  bySource: (source) => request(`/foods/search?source=${encodeURIComponent(source)}`),
};

export const mealApi = {
  addItem: (token, { date, mealType, foodId, quantity }) =>
    request("/meal-items", { method: "POST", body: { date, mealType, foodId, quantity }, token }),
  removeItem: (token, id) => request(`/meal-items/${id}`, { method: "DELETE", token }),
};

export const dashboardApi = {
  get: (token, date) => request(`/dashboard${date ? `?date=${date}` : ""}`, { token }),
};

export const weightApi = {
  log: (token, data) => request("/weight", { method: "POST", body: data, token }),
  history: (token) => request("/weight/history", { token }),
};

export { ApiError };
