import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../services/api.js';
import { formatDate } from '../services/format.js';

// Valeur au format attendu par <input type="datetime-local">
const toLocalInput = (date) => {
  const d = new Date(date.getTime() - date.getTimezoneOffset() * 60000);
  return d.toISOString().slice(0, 16);
};

export default function Dashboard() {
  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({
    title: '',
    startsAt: toLocalInput(new Date()),
    endsAt: toLocalInput(new Date(Date.now() + 2 * 60 * 60 * 1000)),
  });

  const load = async () => {
    try {
      const data = await api.get('/sessions');
      setSessions(data.sessions);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const update = (field) => (e) => setForm({ ...form, [field]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await api.post('/sessions', {
        title: form.title,
        startsAt: new Date(form.startsAt).toISOString(),
        endsAt: new Date(form.endsAt).toISOString(),
      });
      setForm({ ...form, title: '' });
      await load();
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
    <div className="space-y-8">
      <section className="rounded-xl bg-white p-6 shadow">
        <h1 className="mb-4 text-xl font-bold text-gray-900">Nouvelle session de cours</h1>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className={labelClass}>Titre</label>
            <input
              required
              value={form.title}
              onChange={update('title')}
              placeholder="Ex : Cours de JavaScript"
              className={inputClass}
            />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className={labelClass}>Début</label>
              <input type="datetime-local" required value={form.startsAt} onChange={update('startsAt')} className={inputClass} />
            </div>
            <div>
              <label className={labelClass}>Fin</label>
              <input type="datetime-local" required value={form.endsAt} onChange={update('endsAt')} className={inputClass} />
            </div>
          </div>
          {error && <p className="rounded bg-red-50 p-2 text-sm text-red-700">{error}</p>}
          <button
            type="submit"
            disabled={submitting}
            className="w-full rounded-lg bg-indigo-600 py-2.5 font-semibold text-white hover:bg-indigo-700 disabled:opacity-50 sm:w-auto sm:px-6"
          >
            {submitting ? 'Création...' : 'Créer la session'}
          </button>
        </form>
      </section>

      <section>
        <h2 className="mb-3 text-xl font-bold text-gray-900">Mes sessions</h2>
        {loading ? (
          <p className="text-gray-500">Chargement...</p>
        ) : sessions.length === 0 ? (
          <p className="rounded-xl bg-white p-6 text-center text-gray-500 shadow">
            Aucune session pour l'instant. Créez-en une ci-dessus.
          </p>
        ) : (
          <ul className="space-y-3">
            {sessions.map((s) => (
              <li key={s.id}>
                <Link
                  to={`/sessions/${s.id}`}
                  className="flex items-center justify-between gap-3 rounded-xl bg-white p-4 shadow hover:shadow-md"
                >
                  <div>
                    <p className="font-semibold text-gray-900">{s.title}</p>
                    <p className="text-sm text-gray-500">{formatDate(s.startsAt)}</p>
                  </div>
                  <span className="shrink-0 rounded-full bg-indigo-100 px-3 py-1 text-sm font-medium text-indigo-700">
                    {s._count.attendances} présent{s._count.attendances > 1 ? 's' : ''}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}