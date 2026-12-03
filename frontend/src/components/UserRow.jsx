import PropTypes from "prop-types";

export default function UserRow({ user, onDelete, onToggleStatus }) {
  const isActive = user.status === "active";

  return (
    <li className="entity-row">
      <div className="entity-info">
        <div className="entity-title">
          <strong>{user.name}</strong>
          <span className={`badge ${isActive ? "badge-success" : "badge-neutral"}`}>
            {user.status}
          </span>
          <span className="badge badge-neutral">{user.role}</span>
        </div>
        <div className="entity-meta">
          <span>{user.email}</span>
        </div>
      </div>

      <div className="entity-actions">
        <button
          type="button"
          className="btn btn-secondary btn-sm"
          onClick={() => onToggleStatus(user._id, user.status)}
        >
          {isActive ? "Set Inactive" : "Set Active"}
        </button>
        <button
          type="button"
          className="btn btn-danger btn-sm"
          onClick={() => onDelete(user._id)}
        >
          Delete
        </button>
      </div>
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
