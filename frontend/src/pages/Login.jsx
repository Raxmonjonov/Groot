import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { GoogleLogin } from "@react-oauth/google";
import { useAuth } from "../context/AuthContext";

export default function Login() {
  const { login, loginWithGoogle } = useAuth();
  const navigate = useNavigate();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    try {
      await login(username, password);
      navigate("/");
    } catch {
      setError("Login yoki parol noto'g'ri.");
    }
  }

  async function handleGoogleSuccess(credentialResponse) {
    setError("");
    try {
      await loginWithGoogle(credentialResponse.credential);
      navigate("/");
    } catch {
      setError("Google orqali kirishda xatolik yuz berdi.");
    }
  }

  return (
    <div className="mx-auto mt-16 max-w-sm px-4">
      <h1 className="mb-6 text-2xl font-bold text-gray-900 dark:text-gray-100">Kirish</h1>
      <form onSubmit={handleSubmit} className="flex flex-col gap-3">
        <input
          className="rounded-lg border border-gray-300 px-3 py-2 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-100"
          placeholder="Foydalanuvchi nomi"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          required
        />
        <input
          className="rounded-lg border border-gray-300 px-3 py-2 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-100"
          placeholder="Parol"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />
        {error && <p className="text-sm text-red-600">{error}</p>}
        <button
          type="submit"
          className="rounded-lg bg-purple-600 px-3 py-2 font-medium text-white hover:bg-purple-700"
        >
          Kirish
        </button>
      </form>

      <div className="my-4 text-center text-sm text-gray-400">yoki</div>
      <GoogleLogin onSuccess={handleGoogleSuccess} onError={() => setError("Google login muvaffaqiyatsiz tugadi.")} />

      <p className="mt-6 text-sm text-gray-600 dark:text-gray-400">
        Hisobingiz yo'qmi? <Link to="/register" className="text-purple-600 dark:text-purple-400">Ro'yxatdan o'tish</Link>
      </p>
    </div>
  );
}
