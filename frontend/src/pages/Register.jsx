import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    try {
      await register(username, email, password);
      navigate("/");
    } catch (err) {
      const detail = err?.response?.data;
      setError(detail ? JSON.stringify(detail) : "Ro'yxatdan o'tishda xatolik.");
    }
  }

  return (
    <div className="mx-auto mt-16 max-w-sm px-4">
      <div className="glass-card p-6">
        <h1 className="gradient-text mb-6 text-2xl font-extrabold">Ro'yxatdan o'tish</h1>
        <form onSubmit={handleSubmit} className="flex flex-col gap-3">
          <input
            className="input-field"
            placeholder="Foydalanuvchi nomi"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            required
          />
          <input
            className="input-field"
            placeholder="Email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
          <input
            className="input-field"
            placeholder="Parol"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
          {error && <p className="text-sm text-red-500 dark:text-red-400">{error}</p>}
          <button type="submit" className="btn-primary">
            Ro'yxatdan o'tish
          </button>
        </form>
        <p className="mt-6 text-sm text-gray-600 dark:text-gray-400">
          Hisobingiz bormi?{" "}
          <Link to="/login" className="text-violet-600 dark:text-violet-400">
            Kirish
          </Link>
        </p>
      </div>
    </div>
  );
}
