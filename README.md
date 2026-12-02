# CampusReserve - MERN Application (Lab 6–8)

## 1. Structure du projet
- `backend/` : API REST Express + MongoDB Atlas (Mongoose)
- `frontend/` : Application React + Vite (port `5173`, proxy `/api` → `http://localhost:3000`)

## 2. Démarrage (2 terminaux)

### Terminal 1 — Backend
```bash
cd backend
npm install
npm run dev     # ou npm start (http://localhost:3000)
```

### Terminal 2 — Frontend
```bash
cd frontend
npm install
npm run dev     # http://localhost:5173
```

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
