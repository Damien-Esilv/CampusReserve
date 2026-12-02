import { useState } from "react";
import PropTypes from "prop-types";

const ROLES = ["admin", "manager", "student", "teacher"];

export default function UserForm({ onCreated }) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState("student");

  async function handleSubmit(e) {
    e.preventDefault();
    if (!name.trim() || !email.trim()) return;

    await onCreated({
      name: name.trim(),
      email: email.trim(),
      role,
      status: "active",
    });

    setName("");
    setEmail("");
    setRole("student");
  }

  return (
    <form onSubmit={handleSubmit}>
      <input
        type="text"
        value={name}
        onChange={(e) => setName(e.target.value)}
        placeholder="Name"
        required
      />{" "}
      <input
        type="email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        placeholder="Email"
        required
      />{" "}
      <select value={role} onChange={(e) => setRole(e.target.value)}>
        {ROLES.map((r) => (
          <option key={r} value={r}>
            {r}
          </option>
        ))}
      </select>{" "}
      <button type="submit">Add User</button>
    </form>
  );
}

UserForm.propTypes = {
  onCreated: PropTypes.func.isRequired,
};