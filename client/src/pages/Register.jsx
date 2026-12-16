import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from;

  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    role: 'STUDENT',
    inviteCode: '',
  });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const update = (field) => (e) => setForm({ ...form, [field]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await register({
        ...form,
        inviteCode: form.role === 'ORGANIZER' ? form.inviteCode : undefined,
      });
      navigate(from ? from.pathname + from.search : '/', { replace: true });
    } catch (err) {
      setError(err.details?.[0]?.message || err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const inputClass =
    'w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-indigo-500 focus:outline-none';
  const labelClass = 'mb-1 block text-sm font-medium text-gray-700';

  return (
    <div className="mx-auto mt-10 w-full max-w-md rounded-xl bg-white p-6 shadow">
      <h1 className="mb-6 text-2xl font-bold text-gray-900">Inscription</h1>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className={labelClass}>Nom</label>
          <input required value={form.name} onChange={update('name')} className={inputClass} />
        </div>
        <div>
          <label className={labelClass}>Email</label>
          <input type="email" required value={form.email} onChange={update('email')} className={inputClass} />
        </div>
        <div>
          <label className={labelClass}>Mot de passe (8 caractères minimum)</label>
          <input type="password" required minLength={8} value={form.password} onChange={update('password')} className={inputClass} />
        </div>
        <div>
          <label className={labelClass}>Je suis</label>
          <select value={form.role} onChange={update('role')} className={inputClass}>
            <option value="STUDENT">Étudiant</option>
            <option value="ORGANIZER">Formateur</option>
          </select>
        </div>
        {form.role === 'ORGANIZER' && (
          <div>
            <label className={labelClass}>Code d'invitation formateur</label>
            <input required value={form.inviteCode} onChange={update('inviteCode')} className={inputClass} />
          </div>
        )}
        {error && <p className="rounded bg-red-50 p-2 text-sm text-red-700">{error}</p>}
        <button
          type="submit"
          disabled={submitting}
          className="w-full rounded-lg bg-indigo-600 py-2.5 font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
        >
          {submitting ? 'Création...' : 'Créer mon compte'}
        </button>
      </form>
      <p className="mt-4 text-center text-sm text-gray-600">
        Déjà un compte ?{' '}
        <Link to="/login" state={location.state} className="font-medium text-indigo-600">
          Se connecter
        </Link>
      </p>
    </div>
  );
}