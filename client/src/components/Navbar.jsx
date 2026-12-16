import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <header className="bg-indigo-600 text-white">
      <div className="mx-auto flex max-w-4xl items-center justify-between px-4 py-3">
        <Link to="/" className="text-lg font-bold">
          NetYpareo
        </Link>
        {user && (
          <div className="flex items-center gap-3 text-sm">
            <span className="hidden sm:inline">{user.name}</span>
            <button
              onClick={handleLogout}
              className="rounded bg-white/20 px-3 py-1.5 hover:bg-white/30"
            >
              Déconnexion
            </button>
          </div>
        )}
      </div>
    </header>
  );
}