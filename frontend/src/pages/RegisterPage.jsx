import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import Select from "../components/Select";
import useAuth from "../hooks/useAuth";

const SELF_REGISTER_ROLE_OPTIONS = [
  { value: "student", label: "student" },
  { value: "teacher", label: "teacher" },
];

export default function RegisterPage() {
  const { user, register } = useAuth();
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState("student");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  if (user) {
    return <Navigate to="/" replace />;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");

    if (!name.trim() || !email.trim() || !password) {
      setError("Name, email, and password are required.");
      return;
    }
    if (password.length < 6) {
      setError("Password must be at least 6 characters long.");
      return;
    }
    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    try {
      setSubmitting(true);
      await register({
        name: name.trim(),
        email: email.trim(),
        password,
        role,
      });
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
        <h2>Create an Account</h2>
        <p className="auth-subtitle">
          Register as a student or teacher. Manager and admin accounts are
          created by an administrator.
        </p>

        {error && (
          <p className="alert-error" role="alert">
            {error}
          </p>
        )}

        <div className="auth-fields">
          <label className="field">
            Full name *
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Alice Martin"
              autoComplete="name"
              required
            />
          </label>

          <label className="field">
            Email *
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="alice@edu.devinci.fr"
              autoComplete="email"
              required
            />
          </label>

          <div className="field">
            <span>Role</span>
            <Select
              value={role}
              onChange={setRole}
              options={SELF_REGISTER_ROLE_OPTIONS}
              ariaLabel="Select account role"
            />
          </div>

          <label className="field">
            Password *
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="At least 6 characters"
              autoComplete="new-password"
              minLength={6}
              required
            />
          </label>

          <label className="field">
            Confirm password *
            <input
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Repeat your password"
              autoComplete="new-password"
              minLength={6}
              required
            />
          </label>
        </div>

        <button type="submit" className="btn btn-primary" disabled={submitting}>
          {submitting ? "Creating account..." : "Create Account"}
        </button>

        <p className="auth-footer">
          Already have an account? <Link to="/login">Sign in</Link>
        </p>
      </form>
    </section>
  );
}
