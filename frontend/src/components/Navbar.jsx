import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import apiClient from "../api/client";
import { useAuth } from "../context/AuthContext";

const navLinkClass = "text-sm font-medium text-gray-600 hover:text-violet-600 dark:text-gray-300 dark:hover:text-violet-400 transition";

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [unreadCount, setUnreadCount] = useState(0);
  const [unreadMessages, setUnreadMessages] = useState(0);
  const [isDark, setIsDark] = useState(() => localStorage.getItem("groot_theme") !== "light");

  useEffect(() => {
    if (!user) return;
    apiClient
      .get("/notifications/")
      .then(({ data }) => {
        const results = data.results ?? data;
        setUnreadCount(results.filter((n) => !n.is_read).length);
      })
      .catch(() => {});
    apiClient
      .get("/messages/threads/")
      .then(({ data }) => {
        setUnreadMessages(data.reduce((sum, t) => sum + t.unread_count, 0));
      })
      .catch(() => {});
  }, [user]);

  function handleLogout() {
    logout();
    navigate("/login");
  }

  function toggleTheme() {
    const next = !isDark;
    setIsDark(next);
    document.documentElement.classList.toggle("dark", next);
    localStorage.setItem("groot_theme", next ? "dark" : "light");
  }

  return (
    <header className="sticky top-0 z-10 border-b border-black/5 bg-white/70 backdrop-blur-md dark:border-white/10 dark:bg-[#0b0b14]/70">
      <nav className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3">
        <Link to="/" className="gradient-text text-2xl font-extrabold tracking-tight">
          Groot
        </Link>
        <div className="flex items-center gap-5">
          <Link to="/" className={navLinkClass}>
            Lenta
          </Link>
          <Link to="/blog" className={navLinkClass}>
            Blog
          </Link>
          {user && (
            <>
              <Link to="/upload" className={navLinkClass}>
                Yuklash
              </Link>
              <Link to="/qr-generator" className={navLinkClass}>
                QR kod
              </Link>
              <Link to="/notifications" className={navLinkClass}>
                Bildirishnomalar{unreadCount > 0 ? ` (${unreadCount})` : ""}
              </Link>
              <Link to="/messages" className={navLinkClass}>
                Xabarlar{unreadMessages > 0 ? ` (${unreadMessages})` : ""}
              </Link>
              <Link to={`/profile/${user.username}`} className={navLinkClass}>
                {user.username}
              </Link>
              <button onClick={handleLogout} className={navLinkClass}>
                Chiqish
              </button>
            </>
          )}
          {!user && (
            <Link to="/login" className={navLinkClass}>
              Kirish
            </Link>
          )}
          <button
            onClick={toggleTheme}
            className="rounded-full border border-black/10 bg-white/60 p-1.5 text-sm backdrop-blur-md dark:border-white/10 dark:bg-white/5"
            aria-label="Mavzuni almashtirish"
          >
            {isDark ? "☀️" : "🌙"}
          </button>
        </div>
      </nav>
    </header>
  );
}
