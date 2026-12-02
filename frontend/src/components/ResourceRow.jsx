import { useState } from "react";
import PropTypes from "prop-types";

export default function ResourceRow({ resource, onToggle, onDelete }) {
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");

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
    <li className="loan-item">
      <div>
        <strong>{resource.name}</strong> ({resource.category})
        <div className="loan-meta">
          <span>Location: {resource.location}</span>
          <span>Capacity: {resource.capacity}</span>
          <span>Status: {resource.status}</span>
        </div>
      </div>
      <div className="loan-actions">
        <button type="button" disabled={pending} onClick={() => runAction(onToggle, resource)}>
          {resource.status === "available" ? "Mark for Maintenance" : "Mark Available"}
        </button>
        <button type="button" className="btn-danger" disabled={pending} onClick={() => runAction(onDelete, resource._id)}>
          Delete
        </button>
      </div>
      {error && <p className="status-error" role="alert">{error}</p>}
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
  onToggle: PropTypes.func.isRequired,
  onDelete: PropTypes.func.isRequired,
};
