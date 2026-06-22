import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const navLinkClass = "text-sm font-medium text-gray-700 hover:text-purple-600";

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate("/login");
  }

  return (
    <header className="border-b border-gray-200 bg-white">
      <nav className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3">
        <Link to="/" className="text-xl font-bold text-purple-600">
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
        </div>
      </nav>
    </header>
  );
}
