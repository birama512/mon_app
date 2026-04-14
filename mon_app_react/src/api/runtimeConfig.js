import axios from "axios";

const API_BASE_URL =
  process.env.REACT_APP_API_BASE_URL || "https://mon-app-m76s.onrender.com";

export const apiBaseUrl = API_BASE_URL.replace(/\/+$/, "");

export const buildApiUrl = (path) => {
  if (!path) return "";

  const normalizedPath = String(path).trim();
  if (!normalizedPath) return "";

  if (normalizedPath.startsWith("http://") || normalizedPath.startsWith("https://")) {
    return normalizedPath;
  }

  if (normalizedPath.startsWith("/")) {
    return `${apiBaseUrl}${normalizedPath}`;
  }

  return `${apiBaseUrl}/${normalizedPath}`;
};

let interceptorInstalled = false;

if (!interceptorInstalled) {
  axios.interceptors.request.use((config) => {
    if (typeof config.url === "string") {
      config.url = config.url.replace(/^https?:\/\/localhost:8000/i, apiBaseUrl);
    }

    return config;
  });

  interceptorInstalled = true;
}