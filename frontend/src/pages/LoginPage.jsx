import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import useAuth from "../hooks/useAuth";

export default function LoginPage() {
  const { user, login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  if (user) {
    return <Navigate to="/" replace />;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");

    if (!email.trim() || !password) {
      setError("Email and password are required.");
      return;
    }

    try {
      setSubmitting(true);
      await login(email.trim(), password);
      navigate("/", { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="page-section auth-page">
      <form className="card form-card auth-card" onSubmit={handleSubmit}>
        <h2>Sign in to CampusReserve</h2>
        <p className="auth-subtitle">
          Enter your institutional credentials to manage reservations and loans.
        </p>

        {error && (
          <p className="alert-error" role="alert">
            {error}
          </p>
        )}

        <div className="auth-fields">
          <label className="field">
            Email *
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@campusreserve.fr"
              autoComplete="email"
              required
            />
          </label>

          <label className="field">
            Password *
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
              autoComplete="current-password"
              required
            />
          </label>
        </div>

        <button type="submit" className="btn btn-primary" disabled={submitting}>
          {submitting ? "Signing in..." : "Sign In"}
        </button>

        <p className="auth-footer">
          No account yet? <Link to="/register">Create an account</Link>
        </p>
      </form>
    </section>
  );
}
