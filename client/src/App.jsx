import { useEffect } from 'react';
import { Routes, Route, Navigate, Link, useLocation } from 'react-router-dom';
import Navbar from './components/Navbar.jsx';
import ProtectedRoute from './components/ProtectedRoute.jsx';
import { useAuth } from './context/AuthContext.jsx';
import Login from './pages/Login.jsx';
import Register from './pages/Register.jsx';
import Dashboard from './pages/Dashboard.jsx';
import MyAttendances from './pages/MyAttendances.jsx';
import SessionDetail from './pages/SessionDetail.jsx';
import Sign from './pages/Sign.jsx';
import Privacy from './pages/Privacy.jsx';
import Terms from './pages/Terms.jsx';
import NotFound from './pages/NotFound.jsx';

const TITLES = {
  '/login': 'Connexion',
  '/register': 'Inscription',
  '/dashboard': 'Mes sessions',
  '/my': 'Mes présences',
  '/sign': 'Signer ma présence',
  '/privacy': 'Confidentialité (RGPD)',
  '/terms': "Conditions d'utilisation",
};

function usePageTitle() {
  const { pathname } = useLocation();
  useEffect(() => {
    const title = pathname.startsWith('/sessions/')
      ? 'Détail de la session'
      : TITLES[pathname] || (pathname === '/' ? 'Accueil' : 'Page introuvable');
    document.title = `${title} · NetYpareo`;
  }, [pathname]);
}

function Home() {
  const { user, loading } = useAuth();
  if (loading) return null;
  if (!user) return <Navigate to="/login" replace />;
  return <Navigate to={user.role === 'ORGANIZER' ? '/dashboard' : '/my'} replace />;
}

export default function App() {
  usePageTitle();

  return (
    <div className="flex min-h-screen flex-col bg-gray-50">
      <Navbar />
      <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-6">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/privacy" element={<Privacy />} />
          <Route path="/terms" element={<Terms />} />
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute role="ORGANIZER">
                <Dashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/sessions/:id"
            element={
              <ProtectedRoute role="ORGANIZER">
                <SessionDetail />
              </ProtectedRoute>
            }
          />
          <Route
            path="/my"
            element={
              <ProtectedRoute role="STUDENT">
                <MyAttendances />
              </ProtectedRoute>
            }
          />
          <Route
            path="/sign"
            element={
              <ProtectedRoute role="STUDENT">
                <Sign />
              </ProtectedRoute>
            }
          />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
      <footer className="border-t border-gray-200 py-4 text-center text-sm text-gray-500">
        <Link to="/privacy" className="hover:text-indigo-600">Confidentialité</Link>
        {' · '}
        <Link to="/terms" className="hover:text-indigo-600">Conditions d'utilisation</Link>
      </footer>
    </div>
  );
}