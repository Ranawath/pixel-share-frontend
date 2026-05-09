import axios from "axios";

const API_URL = process.env.REACT_APP_API_URL || "http://localhost:5000";

const api = axios.create({
  baseURL: API_URL,
  timeout: 30000,
});

api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("pixelshare_token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem("pixelshare_token");
      localStorage.removeItem("pixelshare_user");
      window.location.href = "/login";
    }
    return Promise.reject(error);
  }
);

export const authAPI = {
  signup: (email, password) =>
    api.post("/api/auth/signup", { email, password }),
  login: (email, password) =>
    api.post("/api/auth/login", { email, password }),
  getMe: () =>
    api.get("/api/auth/me"),
};

export const imagesAPI = {
  upload: (formData, onProgress) =>
    api.post("/api/images/upload", formData, {
      headers: { "Content-Type": "multipart/form-data" },
      onUploadProgress: (progressEvent) => {
        if (onProgress) {
          const percent = Math.round(
            (progressEvent.loaded * 100) / progressEvent.total
          );
          onProgress(percent);
        }
      },
    }),
  getAll: (search = "", page = 1, limit = 20) =>
    api.get("/api/images/", { params: { search, page, limit } }),
  delete: (imageId) =>
    api.delete(`/api/images/${imageId}`),
  getShareLink: (imageId) =>
    api.get(`/api/images/${imageId}/share`),
};

export default api;