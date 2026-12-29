import { useState } from "react";
import PropTypes from "prop-types";
import Select from "./Select";

const ROLE_OPTIONS = [
  { value: "admin", label: "admin" },
  { value: "manager", label: "manager" },
  { value: "student", label: "student" },
  { value: "teacher", label: "teacher" },
];

export default function UserForm({ onCreated }) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("student");
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    if (!name.trim() || !email.trim() || password.length < 6) return;

    try {
      setSubmitting(true);
      await onCreated({
        name: name.trim(),
        email: email.trim(),
        password,
        role,
        status: "active",
      });
      setName("");
      setEmail("");
      setPassword("");
      setRole("student");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form className="card form-card" onSubmit={handleSubmit}>
      <h3>Add a User</h3>

      <div className="form-grid">
        <label className="field">
          Name *
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Full name"
            required
          />
        </label>

        <label className="field">
          Email *
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="name@edu.devinci.fr"
            required
          />
        </label>

        <label className="field">
          Password *
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="At least 6 characters"
            minLength={6}
            required
          />
        </label>

        <div className="field">
          <span>Role</span>
          <Select
            value={role}
            onChange={setRole}
            options={ROLE_OPTIONS}
            ariaLabel="Select user role"
          />
        </div>
      </div>

      <button type="submit" className="btn btn-primary" disabled={submitting}>
        {submitting ? "Adding..." : "Add User"}
      </button>
    </form>
  );
}

UserForm.propTypes = {
  onCreated: PropTypes.func.isRequired,
};
