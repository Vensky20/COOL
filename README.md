# COOL — Discover. Share. Create. Connect.

Plateforme communautaire. **Phases 1 à 3** : interface publique, comptes, profils, publications avec image, likes, commentaires, signalement, blocage.
Sans clés Supabase, le site fonctionne en **mode démo** (données factices). Avec les clés, il utilise la vraie base de données.

## Démarrer

```bash
npm install        # installe les dépendances (une seule fois)
npm run dev        # lance le site sur http://localhost:3000
npm run build      # vérifie que la version de production compile
npm run lint       # vérifie les types TypeScript
```

## Structure

| Dossier / fichier | Rôle |
|---|---|
| `archive/prototype-v2/` | Prototype 2 original, **conservé sans modification** |
| `public/brand/` | Logos (`cool-logo-light.png` pour fond sombre, `cool-logo-dark.png` pour fond clair) |
| `src/app/` | Les pages : accueil, découvrir, collab, défis, opportunités, connexion, inscription |
| `src/components/` | Éléments réutilisables (menu, carte de publication, panneau de droite…) |
| `src/lib/mock-data.ts` | Données factices (mode démo, défis, opportunités) |
| `src/lib/data.ts` | Lecture des données (Supabase ou démo) |
| `src/app/actions/` | Actions serveur : connexion, publier, liker, commenter, profil… |
| `src/lib/validation.ts` | Validation des textes et des fichiers envoyés |
| `src/proxy.ts` | Garde la session de connexion à jour |
| `supabase/schema.sql` | Tables, règles de sécurité (RLS) et stockage des images |
| `src/app/globals.css` | Couleurs et styles (variables en haut du fichier) |
| `.env.example` | Modèle des clés secrètes. Copier vers `.env.local`. **Ne jamais committer `.env.local`.** |

## Git (première fois)

```bash
git init
git add .
git commit -m "Phase 1 : fondations Next.js"
git tag prototype-v2-archive
git branch -M main
git remote add origin https://github.com/TON-COMPTE/cool.git   # dépôt PRIVÉ
git push -u origin main
```

## Activer les comptes (Supabase)

> Si une ancienne version de `supabase/schema.sql` avait déjà été exécutée, relance le nouveau fichier en entier (sans danger).

1. Créer un projet sur supabase.com.
2. *SQL Editor* → *New query* → coller tout `supabase/schema.sql` → *Run*.
3. *Project Settings → API* : copier l'URL et la clé publique dans `.env.local` (modèle : `.env.example`).
4. *Authentication → URL Configuration* : *Site URL* = `http://localhost:3000`, et ajouter `http://localhost:3000/auth/callback` dans *Redirect URLs*.
5. (Pour tester vite) *Authentication → Sign In / Providers → Email* : désactiver *Confirm email*. À réactiver avant le lancement public.
6. Relancer `npm run dev`.
