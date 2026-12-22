# Parure SOCKA

Site e-commerce interactif en 3D pour la parure SOCKA : collier, bracelet et chaîne de cheville à breloques. Marché principal : Côte d'Ivoire.

- Plan du site : https://claude.ai/artifact/31nCr6jRJC8CqRWeD7YUAz
- Plan de développement (15 jours) : https://claude.ai/artifact/CyNfuWJCBJUyB8MwkXGC8E
- Journal d'avancement : https://claude.ai/artifact/EoSucLaeCvBWtmXnYGqcfe

## Stack

| Rôle | Outil |
| --- | --- |
| Site et back-office | Next.js 16 (App Router, TypeScript), Tailwind CSS 4 |
| 3D (accueil) | Three.js 0.188, chargé seulement sur l'accueil (`src/components/scene/`) |
| Hébergement | Cloudflare Workers via OpenNext (`@opennextjs/cloudflare`), R2 pour les médias |
| File d'attente | Cloudflare Durable Objects (J11) |
| Base de données, auth, stockage | Supabase |
| Paiement | CinetPay : Wave, mobile money, Visa, Mastercard (J10) |

Thèmes : **Écrin** (fond blanc, par défaut) et **Nuit** (sombre), via `data-theme` sur `<html>`.

## Prérequis

- Node.js 20.9 ou plus récent (22 recommandé, voir `.nvmrc`)
- Git
- Comptes au nom du client : GitHub, Cloudflare, Supabase

## Démarrer

```bash
npm install
cp .env.example .env.local        # Windows : copy .env.example .env.local
cp .dev.vars.example .dev.vars    # Windows : copy .dev.vars.example .dev.vars
npm run dev                       # http://localhost:3000
```

## Commandes

| Commande | Effet |
| --- | --- |
| `npm run dev` | Serveur de développement Next.js |
| `npm run lint` | ESLint |
| `npm run typecheck` | Vérification TypeScript |
| `npm run preview` | Build Cloudflare et aperçu local dans Wrangler |
| `npm run deploy` | Build et mise en ligne sur Cloudflare Workers |
| `npm run cf-typegen` | Génère les types des bindings Cloudflare |
| `npm run db:push` | Applique les migrations SQL au projet Supabase relié (en ligne, pas la base locale) |
| `npm run db:types` | Régénère `src/types/database.ts` depuis le projet Supabase relié |

## Arborescence

```
src/
  app/              Pages (App Router)
  app/(site)/       Pages publiques : accueil, collection, bijou, parure, atelier, acquérir, contact
  app/admin/        Back-office (connexion, double authentification, bijoux, motifs, médias, équipe)
  lib/admin/        Session et rôles du back-office, aides de formulaire
  components/site/  En-tête, menu téléphone, pied de page et blocs des pages publiques
  components/scene/ Scène 3D de l'accueil : moteur three.js, modèle provisoire, fiches des breloques
  contenus/site.ts  Textes provisoires du site, menu, numéro WhatsApp, bandeau « site de test »
  lib/catalogue.ts  Lecture des bijoux, de leurs motifs et de leurs photos (côté serveur)
  lib/supabase/     Clients Supabase navigateur, serveur et admin (clé secrète, serveur seulement)
  middleware.ts     Protège /admin : session rafraîchie, pages jamais mises en cache ni indexées
  types/database.ts Types générés depuis le schéma Supabase
supabase/
  migrations/       Schéma SQL (bijoux, motifs, positions, médias, équipe, RLS, stockage)
  seed.sql          Données de départ : 3 bijoux, 14 motifs dans l'ordre des photos
  scripts/          Scripts à coller dans l'éditeur SQL de Supabase (ex. ordre des breloques)
  templates/        E-mails d'invitation et de mot de passe oublié
public/             Fichiers statiques, _headers Cloudflare
wrangler.jsonc      Configuration du Worker Cloudflare
open-next.config.ts Configuration de l'adaptateur OpenNext
```

## Mise en place des services (une seule fois)

### Supabase

1. Créer le projet sur supabase.com (région la plus proche : Europe de l'Ouest).
2. Relier et appliquer le schéma :
   ```bash
   npx supabase login
   npx supabase link --project-ref <id-du-projet>
   npm run db:push
   ```
   `db:push` vise le projet en ligne relié (`--remote`). Si la commande demande un mot de passe, c'est celui de la base, choisi à la création du projet.
3. Charger les données de départ : copier le contenu de `supabase/seed.sql` dans l'éditeur SQL du tableau de bord Supabase et l'exécuter.
4. Reporter l'URL, la clé publishable et la clé secrète dans `.env.local`.

### Back-office (`/admin`)

Dans le tableau de bord Supabase :

1. **Authentication > Sign In / Providers** : désactiver « Allow new users to sign up », pour que seules les personnes invitées puissent entrer. Dans le fournisseur **Email**, régler le mot de passe à 12 caractères minimum, avec minuscules, majuscules et chiffres.
2. **Authentication > Multi-Factor** : activer TOTP (application d'authentification).
3. **Authentication > URL Configuration** : Site URL = l'adresse du site (`http://localhost:3000` en local, puis l'adresse Cloudflare). Ajouter les deux dans « Redirect URLs ».
4. **Authentication > Emails** : coller `supabase/templates/invitation.html` dans « Invite user » et `supabase/templates/recuperation.html` dans « Reset password ».

Créer le premier propriétaire :

1. Authentication > Users > « Invite user » avec l'e-mail du propriétaire.
2. Dans l'éditeur SQL :
   ```sql
   insert into public.equipe (user_id, email, role)
   select id, email, 'proprietaire' from auth.users where email = 'adresse@exemple.com';
   ```
3. Ouvrir le lien reçu par e-mail, choisir le mot de passe, puis activer la double authentification.

Ensuite, le propriétaire invite les autres membres depuis `/admin/equipe`.

Rôles :

| Rôle | Droits |
|---|---|
| Propriétaire | Tout, dont l'équipe |
| Rédacteur | Bijoux, motifs, médias |
| Vendeur | Lecture du catalogue (commandes et clients à partir du J9) |

Tous les droits d'écriture sont vérifiés dans la base (RLS) et exigent une session passée par la double authentification.

### Cloudflare (mise en ligne automatique)

1. Tableau de bord Cloudflare > Workers & Pages > Créer > Importer un dépôt GitHub > choisir le dépôt.
2. Commande de build : `npx opennextjs-cloudflare build`. Commande de déploiement : `npx opennextjs-cloudflare deploy`.
3. Variables de build : `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, `NEXT_PUBLIC_SITE_URL`. Secret (Settings > Variables and Secrets, type « Secret ») : `SUPABASE_SECRET_KEY`.
4. Chaque push sur `main` met le site à jour sur `parure-socka.<compte>.workers.dev`. Les autres branches reçoivent leur propre adresse d'aperçu.

## Modèle de données

- **bijoux** : collier, bracelet, chaîne de cheville. Prix en francs CFA (entier), nombre d'exemplaires, statut `brouillon` / `bientot` / `publie` / `archive`. Achat direct, avec disponibilité `en_stock` / `precommande` / `epuise` : en précommande, date d'expédition prévue, plafond de précommandes et acompte en % (vide = paiement intégral).
- **motifs** : les breloques, partagées entre bijoux (un crâne vert est le même sur le collier et le bracelet).
- **bijou_motifs** : quel motif est à quelle position sur quel bijou, et lequel est la pièce centrale. C'est l'ordre du parcours de « Le fil ».
- **medias** : photos, 360°, macros, vidéos et modèles 3D, rattachés à un bijou ou à un motif. Les fichiers sont dans le seau de stockage `medias` (50 Mo maximum, formats limités).
- **equipe** : les membres du back-office et leur rôle. Il reste toujours au moins un propriétaire.
- **messages** : messages envoyés depuis la page Contact. Un visiteur peut seulement en envoyer (ni lire, ni modifier) ; l'équipe les lit et les marque traités dans `/admin/messages`.

Le public ne peut que lire ce qui est publié (RLS). Aucune écriture n'est possible avec la clé publique sans être membre de l'équipe, connecté et passé par la double authentification.

## Pages publiques (J4)

| Adresse | Contenu |
| --- | --- |
| `/` | Scène 3D (voir ci-dessous), ruban des breloques, les pièces, la précommande en 3 étapes |
| `/collection` | Tous les bijoux publiés ou « Bientôt », et la parure |
| `/bijoux/<adresse>` | Fiche d'un bijou : photos, prix, précommande, breloques dans l'ordre de la chaîne |
| `/parure` | Les pièces ensemble et les breloques qu'elles partagent |
| `/atelier`, `/acquerir` | Textes provisoires et blocs « À venir » |
| `/contact` | Formulaire enregistré dans la table `messages` |

Tout vient de la base : un bijou, un prix ou une photo ajoutés dans le back-office apparaissent aussitôt. Le bouton « Précommander » reste désactivé jusqu'au panier (J9).

À remplir dans `src/contenus/site.ts` : le numéro WhatsApp Business (`whatsapp`), le compte Instagram, puis les vrais textes avant la mise en ligne. Les blocs « À venir » signalent ce que le client doit encore fournir (histoire de la marque, matériaux, livraison, garantie…). Le bandeau « Site de test » se retire avec `versionDeTest: false`.

## Accueil en 3D

L'accueil s'ouvre sur le bijou en 3D devant le mot SOCKA géant. Au défilement, il fait un tour complet, la scène passe au sombre (un cercle qui s'ouvre derrière le bijou), puis la caméra s'arrête sur chaque breloque, dans l'ordre de la chaîne (de 01 à 14). Si l'on cesse de défiler entre deux breloques, la page glisse jusqu'à la plus proche, dans le sens du défilement. Toucher une breloque, sur le bijou ou dans la mini-carte à droite, fait voler la caméra jusqu'à elle d'une traite, sans s'arrêter sur les breloques traversées (elle prend du recul en route quand la breloque est loin) ; la toucher à nouveau, ou « Lire sa fiche », ouvre sa fiche (nom, accroche, histoire, matériaux). On peut passer du collier au bracelet.

- **Ce qui vient de la base** : les breloques et leur ordre (fiche du bijou), leur couleur, accroche, histoire et matériaux (fiche du motif). Une breloque sans histoire affiche « Son histoire arrive bientôt. »
- **Longueur de la scène** : un arrêt par breloque (`PAR_ARRET` dans `src/components/scene/choregraphie.ts`, en centièmes de hauteur d'écran). Avec 14 breloques, la scène fait une dizaine d'écrans de défilement.
- **Modèle provisoire** : dessiné en code d'après les photos (`breloques3d.ts`, `piece3d.ts`). Les breloques forment la chaîne ; sur le collier, la pièce centrale pend sous le V.
- **Remplacer par un vrai modèle 3D** : dans le back-office, fiche du bijou, Médias, type « Modèle 3D (.glb) ». Dès qu'un .glb est publié, l'accueil l'affiche à la place du modèle provisoire, sans toucher au code (fichiers compressés Draco ou Meshopt acceptés). Comme le fichier ne dit pas où sont les breloques, la caméra fait alors le tour du bijou ; les fiches restent accessibles par la mini-carte. Si le fichier ne se charge pas, le modèle provisoire revient.
- **Ordre des breloques** : `supabase/scripts/ordre-photos.sql` remet le collier et le bracelet dans l'ordre des photos (à coller dans l'éditeur SQL de Supabase).
- **Accessibilité** : au clavier, Entrée sur un point de la mini-carte amène la caméra sur la breloque et place le focus sur « Lire sa fiche ». Si le visiteur demande moins d'animations, la scène reste fixe, de face, et les fiches s'ouvrent directement par la mini-carte. Sans WebGL ou sans JavaScript, la photo du bijou s'affiche à la place.
- **Performances** : three.js n'est chargé que sur l'accueil, après le texte. La scène se met en pause quand elle sort de l'écran.

## Sécurité

- Aucun secret dans le dépôt : `.env*` et `.dev.vars` sont ignorés par Git.
- Seules les variables `NEXT_PUBLIC_*` arrivent dans le navigateur. La clé secrète Supabase et les clés CinetPay restent côté serveur.
- Les paiements ne sont validés que par la notification serveur signée de CinetPay, jamais par le retour navigateur.
