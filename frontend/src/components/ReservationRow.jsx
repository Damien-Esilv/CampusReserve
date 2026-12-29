import PropTypes from "prop-types";

function formatDate(value) {
  if (!value) return "—";
  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? String(value) : parsed.toLocaleString();
}

const STATUS_BADGE = {
  confirmed: "badge-success",
  pending: "badge-warning",
  cancelled: "badge-neutral",
};

export default function ReservationRow({
  reservation,
  userLabel,
  resourceLabel,
  canConfirm = true,
  onUpdateStatus,
  onDelete,
}) {
  return (
    <li className="entity-row">
      <div className="entity-info">
        <div className="entity-title">
          <strong>{resourceLabel}</strong>
          <span
            className={`badge ${STATUS_BADGE[reservation.status] || "badge-neutral"}`}
          >
            {reservation.status}
          </span>
        </div>
        <div className="entity-meta">
          <span>
            <strong>User:</strong> {userLabel}
          </span>
          <span>
            <strong>From:</strong> {formatDate(reservation.startTime)}
          </span>
          <span>
            <strong>To:</strong> {formatDate(reservation.endTime)}
          </span>
        </div>
      </div>

      <div className="entity-actions">
        {canConfirm && reservation.status === "pending" && (
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => onUpdateStatus(reservation._id, "confirmed")}
          >
            Confirm
          </button>
        )}
        {reservation.status !== "cancelled" && (
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => onUpdateStatus(reservation._id, "cancelled")}
          >
            Cancel
          </button>
        )}
        <button
          type="button"
          className="btn btn-danger btn-sm"
          onClick={() => onDelete(reservation._id)}
        >
          Delete
        </button>
      </div>
    </li>
  );
}

ReservationRow.propTypes = {
  reservation: PropTypes.shape({
    _id: PropTypes.string.isRequired,
    userId: PropTypes.string.isRequired,
    resourceId: PropTypes.string.isRequired,
    startTime: PropTypes.string.isRequired,
    endTime: PropTypes.string.isRequired,
    status: PropTypes.oneOf(["pending", "confirmed", "cancelled"]).isRequired,
  }).isRequired,
  userLabel: PropTypes.string.isRequired,
  resourceLabel: PropTypes.string.isRequired,
  canConfirm: PropTypes.bool,
  onUpdateStatus: PropTypes.func.isRequired,
  onDelete: PropTypes.func.isRequired,
};
