import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { api } from '../services/api.js';
import { formatTime } from '../services/format.js';

export default function Sign() {
  const [params] = useSearchParams();
  const token = params.get('token');
  const [status, setStatus] = useState('idle'); // idle | loading | success | error
  const [message, setMessage] = useState('');
  const [result, setResult] = useState(null);

  const handleSign = async () => {
    setStatus('loading');
    try {
      const data = await api.post('/attendance', { token });
      setResult(data);
      setStatus('success');
    } catch (err) {
      setMessage(err.details?.[0]?.message || err.message);
      setStatus('error');
    }
  };

  if (!token) {
    return (
      <div className="mx-auto mt-10 max-w-md rounded-xl bg-white p-6 text-center shadow">
        <p className="mb-4 text-gray-700">Aucun QR code détecté. Scannez le QR code affiché par votre formateur.</p>
        <Link to="/my" className="text-indigo-600">Mes présences</Link>
      </div>
    );
  }

  return (
    <div className="mx-auto mt-10 max-w-md rounded-xl bg-white p-6 text-center shadow">
      {status === 'success' ? (
        <>
          <p className="mb-2 text-5xl">✅</p>
          <h1 className="mb-1 text-xl font-bold text-gray-900">Présence enregistrée</h1>
          <p className="text-gray-600">
            {result.sessionTitle} · {formatTime(result.signedAt)}
          </p>
          <Link to="/my" className="mt-6 inline-block text-indigo-600">
            Voir mes présences
          </Link>
        </>
      ) : (
        <>
          <h1 className="mb-2 text-xl font-bold text-gray-900">Signer ma présence</h1>
          <p className="mb-6 text-gray-600">Confirmez pour valider votre présence à ce cours.</p>
          {status === 'error' && (
            <p className="mb-4 rounded bg-red-50 p-3 text-sm text-red-700">{message}</p>
          )}
          <button
            onClick={handleSign}
            disabled={status === 'loading'}
            className="w-full rounded-lg bg-indigo-600 py-3 text-lg font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
          >
            {status === 'loading' ? 'Envoi...' : 'Je suis présent'}
          </button>
        </>
      )}
    </div>
  );
}