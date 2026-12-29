import { useState } from "react";
import PropTypes from "prop-types";

export default function ResourceRow({
  resource,
  canManage = true,
  onToggle,
  onDelete,
}) {
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const isAvailable = resource.status === "available";

  async function runAction(action, value) {
    setPending(true);
    setError("");
    try {
      await action(value);
    } catch (err) {
      setError(err.message);
    } finally {
      setPending(false);
    }
  }

  return (
    <li className="entity-row">
      <div className="entity-info">
        <div className="entity-title">
          <strong>{resource.name}</strong>
          <span
            className={`badge ${isAvailable ? "badge-success" : "badge-warning"}`}
          >
            {resource.status}
          </span>
          <span className="badge badge-neutral">{resource.category}</span>
        </div>
        <div className="entity-meta">
          <span>
            <strong>Location:</strong> {resource.location}
          </span>
          <span>
            <strong>Capacity:</strong> {resource.capacity}
          </span>
        </div>
        {error && (
          <p className="alert-error" role="alert">
            {error}
          </p>
        )}
      </div>

      {canManage && (
        <div className="entity-actions">
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            disabled={pending}
            onClick={() => runAction(onToggle, resource)}
          >
            {isAvailable ? "Set Maintenance" : "Mark Available"}
          </button>
          <button
            type="button"
            className="btn btn-danger btn-sm"
            disabled={pending}
            onClick={() => runAction(onDelete, resource._id)}
          >
            Delete
          </button>
        </div>
      )}
    </li>
  );
}

ResourceRow.propTypes = {
  resource: PropTypes.shape({
    _id: PropTypes.string.isRequired,
    name: PropTypes.string.isRequired,
    category: PropTypes.string.isRequired,
    location: PropTypes.string.isRequired,
    capacity: PropTypes.number.isRequired,
    status: PropTypes.string.isRequired,
  }).isRequired,
  canManage: PropTypes.bool,
  onToggle: PropTypes.func.isRequired,
  onDelete: PropTypes.func.isRequired,
};
