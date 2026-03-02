import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || "http://localhost:5000/api",
});

api.interceptors.request.use((config) => {
  const authFreeEndpoints = ["/auth/login", "/auth/forgot-password", "/auth/reset-password"];
  const requestUrl = config.url || "";
  const shouldSkipAuthHeader = authFreeEndpoints.some((endpoint) => requestUrl.includes(endpoint));
  if (shouldSkipAuthHeader) {
    return config;
  }

  const token = localStorage.getItem("adminToken") || localStorage.getItem("token");
  if (token && token.split(".").length === 3) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export default api;
