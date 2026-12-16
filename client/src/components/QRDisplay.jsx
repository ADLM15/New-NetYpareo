import { useEffect, useState } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { api } from '../services/api.js';

const REFRESH_MS = 30000;

export default function QRDisplay({ sessionId }) {
  const [qr, setQr] = useState(null);
  const [error, setError] = useState('');
  const [secondsLeft, setSecondsLeft] = useState(0);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    let cancelled = false;
    let timer;

    const load = async () => {
      try {
        const data = await api.get(`/sessions/${sessionId}/qr`);
        if (cancelled) return;
        setQr(data);
        setError('');
        setSecondsLeft(REFRESH_MS / 1000);
        timer = setTimeout(load, REFRESH_MS);
      } catch (err) {
        if (cancelled) return;
        setQr(null);
        setError(err.message);
        timer = setTimeout(load, 10000);
      }
    };

    load();
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [sessionId]);

  useEffect(() => {
    const tick = setInterval(() => setSecondsLeft((s) => Math.max(0, s - 1)), 1000);
    return () => clearInterval(tick);
  }, []);

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(qr.url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      window.prompt('Copiez ce lien :', qr.url);
    }
  };

  if (error) {
    return <p className="rounded bg-amber-50 p-3 text-sm text-amber-800">{error}</p>;
  }
  if (!qr) {
    return <p className="text-gray-500">Génération du QR code...</p>;
  }

  return (
    <div className="flex flex-col items-center gap-3">
      <div className="rounded-xl border-4 border-indigo-600 bg-white p-4">
        <QRCodeSVG value={qr.url} size={256} level="M" />
      </div>
      <p className="text-sm text-gray-600">
        Nouveau QR code dans <strong>{secondsLeft} s</strong>
      </p>
      <button
        onClick={copyLink}
        className="rounded-lg border border-indigo-600 px-3 py-1.5 text-sm font-medium text-indigo-600 hover:bg-indigo-50"
      >
        {copied ? 'Lien copié ✓' : 'Copier le lien (test sans téléphone)'}
      </button>
    </div>
  );
}