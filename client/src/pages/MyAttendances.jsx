import { useEffect, useState } from 'react';
import { api } from '../services/api.js';
import { formatDate } from '../services/format.js';

export default function MyAttendances() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    api
      .get('/attendance/me')
      .then((data) => setItems(data.attendances))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div>
      <h1 className="mb-4 text-2xl font-bold text-gray-900">Mes présences</h1>
      {error && <p className="rounded bg-red-50 p-3 text-red-700">{error}</p>}
      {loading ? (
        <p className="text-gray-500">Chargement...</p>
      ) : items.length === 0 ? (
        <p className="rounded-xl bg-white p-6 text-center text-gray-500 shadow">
          Aucune présence enregistrée. Scannez le QR code de votre formateur pour signer.
        </p>
      ) : (
        <ul className="space-y-3">
          {items.map((a) => (
            <li key={a.id} className="rounded-xl bg-white p-4 shadow">
              <p className="font-semibold text-gray-900">{a.session.title}</p>
              <p className="text-sm text-gray-500">Signé le {formatDate(a.signedAt)}</p>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}