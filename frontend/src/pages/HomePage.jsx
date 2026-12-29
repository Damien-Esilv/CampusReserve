import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import useAuth from "../hooks/useAuth";

export default function HomePage() {
  const { user, hasRole } = useAuth();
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
      <div className="page-header">
        <h2>CampusReserve Platform</h2>
        {user && (
          <span className="page-count">
            Welcome, {user.name} ({user.role})
          </span>
        )}
      </div>

      <div className="card status-banner">
        <strong>Backend status:</strong>
        {error ? (
          <span className="badge badge-danger">Disconnected ({error})</span>
        ) : (
          <span className="badge badge-success">{statusMessage}</span>
        )}
      </div>

      <div className="module-grid">
        {hasRole("admin") && (
          <Link className="module-card" to="/users">
            <h3>Users</h3>
            <p>Manage campus accounts, roles, and active status.</p>
            <code>/api/users</code>
          </Link>
        )}
        <Link className="module-card" to="/resources">
          <h3>Resources</h3>
          <p>Browse rooms and equipment, capacity, and availability.</p>
          <code>/api/resources</code>
        </Link>
        <Link className="module-card" to="/reservations">
          <h3>Reservations</h3>
          <p>Schedule time slots and confirm or cancel bookings.</p>
          <code>/api/reservations</code>
        </Link>
        <Link className="module-card" to="/loans">
          <h3>Loans</h3>
          <p>Track equipment check-out, return dates, and condition.</p>
          <code>/api/loans</code>
        </Link>
      </div>
    </section>
  );
}
