import axios from "axios";

const base = import.meta.env.VITE_API_URL ?? "http://localhost:5001";

export const API_BASE = `${base}/api`;

const api = axios.create({ baseURL: API_BASE, withCredentials: true });

api.interceptors.response.use(
  (r) => r,
  (err) => {
    err.userMessage =
      err.response?.data?.message ??
      err.response?.data?.error ??
      (err.request && !err.response
        ? "Can't reach the server. Check that the backend is running."
        : err.message);
    if (err.response?.status === 401) window.dispatchEvent(new Event("hireiq:unauthorized"));
    return Promise.reject(err);
  }
);

export const errMsg = (e) => e?.userMessage ?? e?.message ?? "Something went wrong";

export default api;
