export default function Terms() {
  return (
    <article className="space-y-4 rounded-xl bg-white p-6 shadow">
      <h1 className="text-2xl font-bold text-gray-900">Conditions générales d'utilisation</h1>

      <section>
        <h2 className="font-semibold text-gray-900">Objet</h2>
        <p className="text-gray-700">
          NetYpareo permet à un formateur de faire signer la présence de ses étudiants
          grâce à un QR code temporaire. Le service est fourni à titre pédagogique.
        </p>
      </section>

      <section>
        <h2 className="font-semibold text-gray-900">Conditions d'accès</h2>
        <p className="text-gray-700">
          L'accès nécessite un compte personnel. Le rôle de formateur est réservé aux personnes
          disposant d'un code d'invitation. L'utilisateur est responsable de la confidentialité de son mot de passe.
        </p>
      </section>

      <section>
        <h2 className="font-semibold text-gray-900">Règles d'utilisation</h2>
        <p className="text-gray-700">
          Chaque étudiant ne peut signer que pour lui-même. Il est interdit de signer à la place d'un tiers,
          de partager un QR code avec une personne absente, de tenter de contourner la sécurité du service
          ou de l'utiliser de façon abusive.
        </p>
      </section>

      <section>
        <h2 className="font-semibold text-gray-900">Responsabilités</h2>
        <p className="text-gray-700">
          Le service est fourni sans garantie de disponibilité continue. L'éditeur ne peut être tenu responsable
          d'une interruption, ni d'une signature non enregistrée faute de connexion. Les comptes en infraction
          peuvent être suspendus.
        </p>
      </section>

      <section>
        <h2 className="font-semibold text-gray-900">Propriété intellectuelle</h2>
        <p className="text-gray-700">
          Le code, le design et les contenus de NetYpareo appartiennent à leur auteur. Toute reproduction
          sans autorisation est interdite, hors cadre pédagogique.
        </p>
      </section>
    </article>
  );
}