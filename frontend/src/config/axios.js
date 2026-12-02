import axios from "axios";
import { auth } from "./firebase.js";

const backendUrl = (import.meta.env.VITE_BACKEND_URL || "http://localhost:3000"
);

const api = axios.create({
  baseURL: `${backendUrl}/api`,
  // Without a timeout a hung backend request never settles, which kept
  // auth `loading` true forever and froze the splash screen.
  timeout: 15000,
  headers: {
    "Content-Type": "application/json",
  },
});


api.interceptors.request.use(
  async (config) => {
    const user = auth.currentUser;

    if (user) {
      const token = await user.getIdToken();

      config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

export default api;