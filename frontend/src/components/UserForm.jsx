import { useState } from "react";
import PropTypes from "prop-types";

const ROLES = ["admin", "manager", "student", "teacher"];

export default function UserForm({ onCreated }) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState("student");
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    if (!name.trim() || !email.trim()) return;

    try {
      setSubmitting(true);
      await onCreated({
        name: name.trim(),
        email: email.trim(),
        role,
        status: "active",
      });
      setName("");
      setEmail("");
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
          Role
          <select value={role} onChange={(e) => setRole(e.target.value)}>
            {ROLES.map((r) => (
              <option key={r} value={r}>
                {r}
              </option>
            ))}
          </select>
        </label>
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
