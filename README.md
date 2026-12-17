# NetYpareo

Application web d'**émargement électronique** : le formateur affiche un QR code qui se renouvelle, les étudiants le scannent et signent leur présence depuis leur téléphone. Fini la feuille de présence papier.
## Démo en ligne

**https://netypareo-rayane.onrender.com**

Hébergé sur Render (offre gratuite) : si le site n'a pas été ouvert depuis un moment, l'API met environ une minute à se réveiller. L'inscription formateur demande un code d'invitation, fourni sur demande.

## Fonctionnalités

**Formateur**
- Inscription avec un code d'invitation, puis connexion
- Création de sessions de cours (titre, début, fin)
- QR code qui se renouvelle toutes les 30 secondes
- Liste des présents mise à jour en direct (toutes les 5 secondes)
- Export CSV des présences (compatible Excel)

**Étudiant**
- Inscription et connexion
- Scan du QR code avec l'appareil photo du téléphone, puis confirmation en un clic
- Historique de ses présences

## Lancer le projet (Docker)

Prérequis : [Docker Desktop](https://www.docker.com/products/docker-desktop/) installé et lancé. Rien d'autre à installer, aucun fichier `.env` à créer.

```bash
git clone https://github.com/ADLM15/New-NetYpareo.git
cd New-NetYpareo
docker compose up --build
```

Le premier démarrage prend quelques minutes (téléchargement et compilation). Quand le terminal affiche `API disponible sur http://localhost:3000`, ouvrez **http://localhost:8080**.

Les tables de la base sont créées automatiquement au démarrage de l'API. Pour arrêter : `Ctrl + C`, puis `docker compose down` (ajoutez `-v` pour effacer aussi les données).

### Essayer l'application

1. Cliquez sur **S'inscrire**, choisissez **Formateur** et saisissez le code d'invitation `formateur2026` (valeur par défaut).
2. Créez une session de cours : sa page affiche le QR code et la liste des présents.
3. Dans une **fenêtre de navigation privée** (un autre cookie), créez un compte **Étudiant**.
4. Scannez le QR code avec un téléphone, ou cliquez sur **Copier le lien** sous le QR et collez-le dans la fenêtre de l'étudiant, puis cliquez sur **Je suis présent**. Le lien expire au bout de 45 secondes : en cas d'erreur, recopiez-le.
5. La présence apparaît chez le formateur en quelques secondes.

Pour scanner avec un vrai téléphone, le QR doit pointer vers une adresse que le téléphone atteint : définissez `CLIENT_URL=http://<IP-de-votre-PC>:8080` (voir `.env.example`) avant de lancer Docker. Le PC et le téléphone doivent être sur le même Wi-Fi.

## Choix techniques

| Couche | Technologie | Pourquoi |
|---|---|---|
| Interface | React + Vite + Tailwind CSS | Composants réutilisables, build rapide, interface responsive sans écrire de CSS à la main |
| API | Node.js + Express | Le même langage (JavaScript) partout, très répandu, simple à tester |
| Base de données | PostgreSQL | Base relationnelle fiable, contraintes d'unicité qui garantissent les règles métier |
| ORM | Prisma 7 | Schéma typé, migrations versionnées, requêtes paramétrées (protection contre l'injection SQL) |
| Validation | Zod | Les données reçues sont vérifiées côté serveur |
| Tests | Vitest + Supertest | Tests de l'API sans lancer de vrai serveur |
| Conteneurs | Docker Compose, nginx | Un seul `docker compose up` lance la base, l'API et le site |
| Intégration continue | GitHub Actions | Les tests tournent à chaque Pull Request |

### Architecture

```
New-NetYpareo/
├── client/                React + Vite + Tailwind (servi par nginx en Docker)
│   └── src/ pages, components, context (auth), services (appels API)
├── server/                Node + Express + Prisma
│   ├── prisma/            schéma et migrations
│   └── src/
│       ├── routes/        définition des URL
│       ├── controllers/   lecture de la requête, envoi de la réponse
│       ├── services/      logique métier (QR code, présences, authentification)
│       ├── middlewares/   authentification, rôles, validation, erreurs
│       └── tests/         tests automatiques
├── .github/workflows/     CI (tests et build)
└── docker-compose.yml     db + server + client
```

L'API est découpée en couches (routes, contrôleurs, services) pour que la logique métier se teste et évolue sans toucher au reste. `app.js` (la configuration d'Express) est séparé de `server.js` (le démarrage), ce qui permet les tests sans ouvrir de port.

## Fiabilité et sécurité

**Contre la triche à l'émargement**
- Le QR code contient un jeton signé valable **45 secondes** et renouvelé toutes les 30 secondes : une photo envoyée à un absent est inutile.
- Chaque session a son propre secret de signature, donc un jeton ne vaut que pour sa session.
- Une contrainte unique en base (`étudiant + session`) interdit la double signature, même avec deux requêtes simultanées.
- La signature n'est acceptée que pendant l'horaire de la session.
- Un compte personnel par étudiant est obligatoire.

**Sécurité de l'application**
- Mots de passe hashés avec bcrypt, jamais renvoyés par l'API.
- Connexion par cookie `HttpOnly` et `SameSite` : le JavaScript du navigateur ne peut pas le lire.
- Rôles contrôlés côté serveur sur chaque route, et un formateur ne voit que ses propres sessions.
- Limitation du nombre de tentatives (connexion, inscription, signature).
- En-têtes de sécurité (Helmet), validation de toutes les entrées (Zod), requêtes paramétrées (Prisma).
- Export CSV protégé contre l'injection de formules Excel.
- Rôle formateur réservé par un code d'invitation.
- Secrets dans `.env` (exclu de Git) ; `.env.example` fournit un modèle.

## Développement en local (sans Docker complet)

Prérequis : Node 20+ et Docker (pour la base).

```bash
docker compose up -d db

# API
cd server
cp .env.example .env     # puis adapter les valeurs
npm install
npx prisma generate
npx prisma migrate deploy
npm run dev              # http://localhost:3000

# Site (autre terminal)
cd client
npm install
npm run dev              # http://localhost:5173 (proxy /api vers le port 3000)
```

## Tests

Les tests utilisent une base séparée (`netypareo_test`) pour ne jamais toucher aux vraies données.

```bash
docker compose exec db psql -U netypareo -c "CREATE DATABASE netypareo_test;"
cd server
# DATABASE_URL pointant vers netypareo_test : appliquer les migrations
npx prisma migrate deploy
# TEST_DATABASE_URL dans server/.env, puis :
npm test
```

14 tests couvrent l'inscription, la connexion, les rôles et accès refusés, la double signature, les QR codes expirés ou falsifiés, l'isolation entre formateurs et l'export CSV. Ils tournent aussi automatiquement sur GitHub à chaque Pull Request.

## API

| Méthode | Route | Rôle | Description |
|---|---|---|---|
| POST | `/api/auth/register` | public | Inscription |
| POST | `/api/auth/login` | public | Connexion |
| POST | `/api/auth/logout` | connecté | Déconnexion |
| GET | `/api/auth/me` | connecté | Utilisateur courant |
| POST | `/api/sessions` | formateur | Créer une session |
| GET | `/api/sessions` | formateur | Lister ses sessions |
| GET | `/api/sessions/:id` | formateur | Détail et présences |
| GET | `/api/sessions/:id/qr` | formateur | Générer un QR code |
| GET | `/api/sessions/:id/export` | formateur | Export CSV |
| POST | `/api/attendance` | étudiant | Signer avec le jeton du QR |
| GET | `/api/attendance/me` | étudiant | Mes présences |

## Limites et pistes d'amélioration

- Les présences se rafraîchissent par interrogation toutes les 5 secondes. Des WebSockets ou des Server-Sent Events donneraient un temps réel strict.
- Pas encore de réinitialisation de mot de passe ni de vérification d'email.
- Un étudiant pourrait signer pour un camarade en lui prêtant son téléphone connecté : la géolocalisation ou la double authentification renforceraient ce point.
- Le code d'invitation formateur est unique ; une vraie gestion des rôles passerait par un compte administrateur.

## Équipe

Projet réalisé par Rayane Aoudache ([@ADLM15](https://github.com/ADLM15)) dans le cadre du fil rouge IPSSI.