export default function Privacy() {
  return (
    <article className="space-y-4 rounded-xl bg-white p-6 shadow">
      <h1 className="text-2xl font-bold text-gray-900">Politique de confidentialité (RGPD)</h1>

      <section>
        <h2 className="font-semibold text-gray-900">Responsable du traitement</h2>
        <p className="text-gray-700">
          NetYpareo est un projet pédagogique réalisé dans le cadre d'une formation.
          Le responsable du traitement est l'auteur du projet (Rayane Aoudache).
        </p>
      </section>

      <section>
        <h2 className="font-semibold text-gray-900">Données collectées</h2>
        <p className="text-gray-700">
          Nom, adresse email, mot de passe (stocké uniquement sous forme chiffrée,
          jamais en clair), rôle (étudiant ou formateur) et horodatage des signatures de présence.
        </p>
      </section>

      <section>
        <h2 className="font-semibold text-gray-900">Finalités et base légale</h2>
        <p className="text-gray-700">
          Les données servent uniquement à gérer l'émargement électronique : créer des sessions de cours,
          enregistrer et consulter les présences. La base légale est l'exécution du service demandé
          par l'utilisateur lors de la création de son compte.
        </p>
      </section>

      <section>
        <h2 className="font-semibold text-gray-900">Durée de conservation</h2>
        <p className="text-gray-700">
          Les données sont conservées tant que le compte existe, et au maximum 12 mois après la fin du projet.
        </p>
      </section>

      <section>
        <h2 className="font-semibold text-gray-900">Cookies</h2>
        <p className="text-gray-700">
          Un seul cookie technique est utilisé pour maintenir votre connexion. Il est indispensable
          au fonctionnement du service. Aucun cookie publicitaire ni outil de mesure d'audience n'est utilisé,
          aucune bannière de consentement n'est donc nécessaire.
        </p>
      </section>

      <section>
        <h2 className="font-semibold text-gray-900">Vos droits</h2>
        <p className="text-gray-700">
          Vous disposez d'un droit d'accès, de rectification, d'effacement, d'opposition, de limitation
          et de portabilité de vos données. Pour les exercer, contactez-nous à
          {' '}<strong>raoudache.bluerayane@gmail.com</strong>. Vous pouvez aussi saisir la CNIL (cnil.fr).
        </p>
      </section>
    </article>
  );
}