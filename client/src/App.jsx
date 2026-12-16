import { Routes, Route, Navigate } from 'react-router-dom';
import Navbar from './components/Navbar.jsx';
import ProtectedRoute from './components/ProtectedRoute.jsx';
import { useAuth } from './context/AuthContext.jsx';
import Login from './pages/Login.jsx';
import Register from './pages/Register.jsx';
import Dashboard from './pages/Dashboard.jsx';
import MyAttendances from './pages/MyAttendances.jsx';
import SessionDetail from './pages/SessionDetail.jsx';
import Sign from './pages/Sign.jsx';

function Home() {
  const { user, loading } = useAuth();
  if (loading) return null;
  if (!user) return <Navigate to="/login" replace />;
  return <Navigate to={user.role === 'ORGANIZER' ? '/dashboard' : '/my'} replace />;
}

export default function App() {
  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <main className="mx-auto max-w-4xl px-4 py-6">
        <Routes>
          <Route
  path="/sessions/:id"
  element={
    <ProtectedRoute role="ORGANIZER">
      <SessionDetail />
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
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute role="ORGANIZER">
                <Dashboard />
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
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
    </div>
  );
}