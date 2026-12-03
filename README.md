# CampusReserve - MERN Application (Lab 6–8)

## 1. Structure du projet
- `backend/` : API REST Express + MongoDB Atlas (Mongoose)
- `frontend/` : Application React + Vite (port `5173`, proxy `/api` → `http://localhost:3000`)

## 2. Installation et démarrage

```bash
npm install --prefix backend
npm install --prefix frontend
```

```bash
npm run dev
```

Le frontend est accessible sur `http://localhost:5173` et l’API sur `http://localhost:3000`. Arrêter les deux avec `Ctrl+C`.

## 3. Tests backend
```bash
cd backend
npm test
```

## 4. Répartition des entités (1 par membre)
- **Users** (`/api/users`) : `hooks/useUsers.js`, `components/UserRow.jsx`, `components/UserForm.jsx`, `pages/UsersPage.jsx`
- **Resources** (`/api/resources`) : `hooks/useResources.js`, `components/ResourceRow.jsx`, `components/ResourceForm.jsx`, `pages/ResourcesPage.jsx`
- **Reservations** (`/api/reservations`) : `hooks/useReservations.js`, `components/ReservationRow.jsx`, `components/ReservationForm.jsx`, `pages/ReservationsPage.jsx`
- **Loans** (`/api/loans`) : `hooks/useLoans.js`, `components/LoanRow.jsx`, `components/LoanForm.jsx`, `pages/LoansPage.jsx`

## 5. Git workflow
1. `git checkout -b feature/frontend-<votre-entite>`
2. Implémenter votre hook, vos composants (avec `PropTypes`) et votre page
3. Vérifier `npm run build` et `npm run lint` dans `frontend/`
4. `git commit` & `git push`
5. Ouvrir une Pull Request vers `main`
