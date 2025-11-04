# Todo App Frontend

Application Next.js 14 pour la gestion de tâches collaborative.

## Installation

```bash
npm install
```

## Configuration

Le fichier `.env.local` contient l'URL de l'API :

```env
NEXT_PUBLIC_API_URL=http://localhost:5000/api
```

## Démarrage

```bash
# Mode développement
npm run dev

# Build production
npm run build

# Démarrer en production
npm start
```

L'application sera disponible sur `http://localhost:3000`

## Fonctionnalités

- ✅ Authentification (Inscription / Connexion)
- ✅ Création, modification, suppression de tâches
- ✅ Marquage des tâches comme terminées
- ✅ Priorités (Basse, Moyenne, Haute)
- ✅ Dates d'échéance
- ✅ Partage de tâches avec d'autres utilisateurs
- ✅ Permissions (Lecture seule / Édition)
- ✅ Filtres (Toutes, Actives, Terminées, Partagées)
- ✅ Interface responsive et moderne avec Tailwind CSS
- ✅ Animations fluides

## Technologies

- **Next.js 14** avec App Router
- **TypeScript** pour le typage
- **Tailwind CSS** pour le design
- **Axios** pour les requêtes API
- **React Hot Toast** pour les notifications
- **Lucide React** pour les icônes
- **date-fns** pour la gestion des dates
