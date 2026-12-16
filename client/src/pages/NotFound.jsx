import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <div className="mx-auto mt-16 max-w-md text-center">
      <p className="text-6xl font-bold text-indigo-600">404</p>
      <h1 className="mt-2 text-2xl font-bold text-gray-900">Page introuvable</h1>
      <p className="mt-2 text-gray-600">
        Cette page n'existe pas ou a été déplacée.
      </p>
      <Link
        to="/"
        className="mt-6 inline-block rounded-lg bg-indigo-600 px-6 py-2.5 font-semibold text-white hover:bg-indigo-700"
      >
        Retour à l'accueil
      </Link>
    </div>
  );
}