/* eslint-disable react-refresh/only-export-components */
import React, { createContext, useContext, useEffect, useState } from "react";
import client, { setAuthToken } from "../api/client";
import type { User, AuthResponse } from "../types";
import { useNavigate } from "react-router-dom";

type AuthContextValue = {
  user: User | null;
  token: string | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const navigate = useNavigate();

  const [token, setToken] = useState<string | null>(() => localStorage.getItem("token"));
  const [user, setUser] = useState<User | null>(() => {
    const s = localStorage.getItem("user");
    return s ? JSON.parse(s) : null;
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setAuthToken(token);
    if (token) localStorage.setItem("token", token);
    else localStorage.removeItem("token");
  }, [token]);

  useEffect(() => {
    if (user) localStorage.setItem("user", JSON.stringify(user));
    else localStorage.removeItem("user");
  }, [user]);

  // login: calls POST /api/login -> expects { user, token }
  async function login(email: string, password: string) {
    try {
      setLoading(true);
      const res = await client.post<AuthResponse>("/login", { email, password });
      const data = res.data;
      setToken(data.token);
      setUser(data.user);
      // set header immediately
      setAuthToken(data.token);
      navigate("/");
    } finally {
      setLoading(false);
    }
  }

  async function logout() {
    try {
      await client.post("/logout");
    } catch {
      // console.warn('logout error', err);
    } finally {
      setToken(null);
      setUser(null);
      setAuthToken(null);
      navigate("/login");
    }
  }

  return (
    <AuthContext.Provider value={{ user, token, loading, login, logout }}>{children}</AuthContext.Provider>
  );
};

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
}
