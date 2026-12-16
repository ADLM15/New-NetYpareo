import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import QRDisplay from '../components/QRDisplay.jsx';
import { api } from '../services/api.js';
import { formatDate, formatTime } from '../services/format.js';

export default function SessionDetail() {
  const { id } = useParams();
  const [session, setSession] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;

    const load = async () => {
      try {
        const data = await api.get(`/sessions/${id}`);
        if (!cancelled) setSession(data.session);
      } catch (err) {
        if (!cancelled) setError(err.message);
      }
    };

    load();
    const timer = setInterval(load, 5000);
    return () => {
      cancelled = true;
      clearInterval(timer);
    };
  }, [id]);

  if (error && !session) {
    return (
      <div className="space-y-3">
        <p className="rounded bg-red-50 p-3 text-red-700">{error}</p>
        <Link to="/dashboard" className="text-indigo-600">← Retour</Link>
      </div>
    );
  }
  if (!session) return <p className="text-gray-500">Chargement...</p>;

  return (
    <div className="space-y-6">
      <Link to="/dashboard" className="text-sm text-indigo-600">← Mes sessions</Link>

      <div>
        <h1 className="text-2xl font-bold text-gray-900">{session.title}</h1>
        <p className="text-sm text-gray-500">
          {formatDate(session.startsAt)} → {formatDate(session.endsAt)}
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <section className="rounded-xl bg-white p-6 shadow">
          <h2 className="mb-4 text-center text-lg font-semibold">QR code de présence</h2>
          <QRDisplay sessionId={id} />
        </section>

        <section className="rounded-xl bg-white p-6 shadow">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-lg font-semibold">
              Présents ({session.attendances.length})
            </h2>
            <a
              href={`/api/sessions/${id}/export`}
              className="rounded-lg bg-indigo-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-indigo-700"
            >
              Export CSV
            </a>
          </div>
          {session.attendances.length === 0 ? (
            <p className="text-gray-500">Personne n'a encore signé.</p>
          ) : (
            <ul className="divide-y divide-gray-100">
              {session.attendances.map((a) => (
                <li key={a.id} className="flex items-center justify-between py-2">
                  <div>
                    <p className="font-medium text-gray-900">{a.student.name}</p>
                    <p className="text-xs text-gray-500">{a.student.email}</p>
                  </div>
                  <span className="text-sm text-gray-600">{formatTime(a.signedAt)}</span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}