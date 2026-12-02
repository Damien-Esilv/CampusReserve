import { BrowserRouter, Route, Routes } from "react-router-dom";
import Header from "./components/Header";
import HomePage from "./pages/HomePage";
import UsersPage from "./pages/UsersPage";
import ResourcesPage from "./pages/ResourcesPage";
import ReservationsPage from "./pages/ReservationsPage";
import LoansPage from "./pages/LoansPage";
import "./App.css";

function App() {
  return (
    <BrowserRouter>
      <Header />
      <main className="app-main">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/users" element={<UsersPage />} />
          <Route path="/resources" element={<ResourcesPage />} />
          <Route path="/reservations" element={<ReservationsPage />} />
          <Route path="/loans" element={<LoansPage />} />
        </Routes>
      </main>
    </BrowserRouter>
  );
}

export default App;
