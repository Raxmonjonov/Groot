import { createContext, useContext, useEffect, useState } from "react";
import apiClient from "../api/client";

const AuthContext = createContext(null);

function storeTokens({ access, refresh }) {
  localStorage.setItem("groot_access", access);
  if (refresh) localStorage.setItem("groot_refresh", refresh);
}

function clearTokens() {
  localStorage.removeItem("groot_access");
  localStorage.removeItem("groot_refresh");
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const access = localStorage.getItem("groot_access");
    if (!access) {
      setLoading(false);
      return;
    }
    apiClient
      .get("/auth/me/")
      .then(({ data }) => setUser(data))
      .catch(() => clearTokens())
      .finally(() => setLoading(false));
  }, []);

  async function login(username, password) {
    const { data } = await apiClient.post("/auth/login/", { username, password });
    storeTokens(data);
    setUser(data.user);
  }

  async function register(username, email, password) {
    await apiClient.post("/auth/register/", { username, email, password });
    await login(username, password);
  }

  async function loginWithGoogle(idToken) {
    const { data } = await apiClient.post("/auth/google/", { id_token: idToken });
    storeTokens(data);
    setUser(data.user);
  }

  function logout() {
    clearTokens();
    setUser(null);
  }

  async function updateUser(formData) {
    const { data } = await apiClient.patch("/auth/me/", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });
    setUser(data);
    return data;
  }

  const value = { user, loading, login, register, loginWithGoogle, logout, updateUser };
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
