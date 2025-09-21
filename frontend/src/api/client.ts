import axios from "axios";

const API_BASE = (import.meta.env.VITE_API_BASE as string) || "http://localhost:8000";

const client = axios.create({
  baseURL: `${API_BASE}/api`,
  headers: {
    Accept: "application/json",
  },
});

export function setAuthToken(token: string | null) {
  if (token) {
    client.defaults.headers.common["Authorization"] = `Bearer ${token}`;
  } else {
    delete client.defaults.headers.common["Authorization"];
  }
}

export default client;
