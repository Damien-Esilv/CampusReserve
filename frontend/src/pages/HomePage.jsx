import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

export default function HomePage() {
  const [statusMessage, setStatusMessage] = useState("Connecting to backend...");
  const [error, setError] = useState("");

  useEffect(() => {
    fetch("/api")
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json();
      })
      .then((data) => {
        setStatusMessage(data.message || "Connected");
        setError("");
      })
      .catch((err) => {
        setError(err.message);
        setStatusMessage("");
      });
  }, []);

  return (
    <section className="page-section">
      <h2>Bienvenue sur CampusReserve</h2>
      <p className="status-banner">
        <strong>Backend status :</strong>{" "}
        {error ? (
          <span className="status-error">Disconnected ({error})</span>
        ) : (
          <span className="status-ok">{statusMessage}</span>
        )}
      </p>

      <div className="module-grid">
        <Link className="module-card" to="/users">
          <h3>Users</h3>
          <p>Gestion des utilisateurs (/api/users)</p>
        </Link>
        <Link className="module-card" to="/resources">
          <h3>Resources</h3>
          <p>Salles et équipements (/api/resources)</p>
        </Link>
        <Link className="module-card" to="/reservations">
          <h3>Reservations</h3>
          <p>Demandes de réservation (/api/reservations)</p>
        </Link>
        <Link className="module-card" to="/loans">
          <h3>Loans</h3>
          <p>Suivi des prêts et retours (/api/loans)</p>
        </Link>
      </div>
    </section>
  );
}
