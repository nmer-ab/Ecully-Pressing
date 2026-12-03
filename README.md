# Écully Pressing

Site du pressing Écully Pressing, 16 rue Auguste Tramier, Écully : accueil, tarifs avec estimateur, réservation d'un créneau de dépôt en ligne et carte d'accès. Pensé d'abord pour le mobile, installable comme application (PWA).

## Stack

- [Next.js 15](https://nextjs.org) (App Router, TypeScript, React 19)
- [Tailwind CSS v4](https://tailwindcss.com)
- [Supabase](https://supabase.com) pour les réservations (appelé uniquement côté serveur)
- [MapLibre GL](https://maplibre.org) et les tuiles OpenFreeMap pour la carte

## Commandes

```bash
npm install     # installe les dépendances et copie le worker de la carte dans public/
npm run dev     # serveur de développement sur http://localhost:3000
npm test        # tests unitaires (réservation, tarifs, validation, recherche, mode démo)
npm run build   # build de production
```

## Variables d'environnement

Copiez `.env.example` en `.env.local` et remplissez :

| Variable | Rôle |
| --- | --- |
| `SUPABASE_URL` | URL du projet Supabase |
| `SUPABASE_SERVICE_ROLE_KEY` | Clé `service_role`, lue seulement par les routes serveur. Ne jamais l'exposer côté client ni la committer. |

Sans ces variables :

- en développement, la réservation passe en **mode démo** : créneaux gardés en mémoire, numéros `DEMO-0001`, `DEMO-0002`… ;
- en production, l'API répond 503 et la page `/reserver` invite à appeler le pressing.

## Base de données

Le schéma (table des réservations et fonction `creer_reservation`) est dans `supabase/migrations/001_reservations.sql`.
