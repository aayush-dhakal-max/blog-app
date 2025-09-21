import axios from "axios";
// import { useAuth } from "../contexts/AuthContext.tsx";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:8000";

const api = axios.create({
  baseURL: `${API_BASE_URL}/api`,
  headers: {
    "Content-Type": "application/json",
    Accept: "application/json",
  },
});

// Interceptor to add token
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      window.location.href = "/login";
    }
    return Promise.reject(error);
  }
);

export const login = async (email: string, password: string) => {
  const response = await api.post("/login", { email, password });
  return response.data;
};

export const logout = async () => {
  await api.post("/logout");
};

export const getPosts = async () => {
  const response = await api.get("/posts");
  return response.data;
};

export const getPost = async (id: number) => {
  const response = await api.get(`/posts/${id}`);
  return response.data;
};

export const createPost = async (data: {
  title: string;
  content: string;
  category_id: number;
  is_active: "Yes" | "No";
}) => {
  const response = await api.post("/posts", data);
  return response.data;
};

export const updatePost = async (
  id: number,
  data: { title: string; content: string; category_id: number; is_active: "Yes" | "No" }
) => {
  const response = await api.put(`/posts/${id}`, data);
  return response.data;
};

export const deletePost = async (id: number) => {
  await api.delete(`/posts/${id}`);
};

export const getCategories = async () => {
  const response = await api.get("/categories");
  return response.data;
};
