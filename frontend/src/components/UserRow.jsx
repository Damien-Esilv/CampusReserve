import PropTypes from "prop-types";

export default function UserRow({ user, onDelete, onToggleStatus }) {
  const isActive = user.status === "active";

  return (
    <li>
      <strong>{user.name}</strong> — {user.email} — <em>{user.role}</em>{" "}
      <span>[{isActive ? "active" : "inactive"}]</span>{" "}
      <button onClick={() => onToggleStatus(user._id, user.status)}>
        {isActive ? "Set inactive" : "Set active"}
      </button>{" "}
      <button onClick={() => onDelete(user._id)}>Delete</button>
    </li>
  );
}

UserRow.propTypes = {
  user: PropTypes.shape({
    _id: PropTypes.string.isRequired,
    name: PropTypes.string.isRequired,
    email: PropTypes.string.isRequired,
    role: PropTypes.oneOf(["admin", "manager", "student", "teacher"])
      .isRequired,
    status: PropTypes.oneOf(["active", "inactive"]).isRequired,
  }).isRequired,
  onDelete: PropTypes.func.isRequired,
  onToggleStatus: PropTypes.func.isRequired,
};