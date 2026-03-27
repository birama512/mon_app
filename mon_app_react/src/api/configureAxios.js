import axios from "axios";

const rawApiBase = process.env.REACT_APP_API_URL || "http://localhost:8000";
const API_BASE_URL = rawApiBase.replace(/\/$/, "");

// Rewrite legacy localhost URLs so production keeps working without touching every file.
axios.interceptors.request.use((config) => {
  if (typeof config.url === "string" && config.url.startsWith("http://localhost:8000")) {
    config.url = config.url.replace("http://localhost:8000", API_BASE_URL);
  }

  return config;
});

export { API_BASE_URL };
