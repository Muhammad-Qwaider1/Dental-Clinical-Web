import axios from "axios";

const API_BASE_URL = "https://main-dental-clinical.onrender.com";

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem("dental_access_token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem("dental_access_token");
      localStorage.removeItem("dental_auth_user");
      window.location.href = "/login";
    }
    return Promise.reject(error);
  }
);