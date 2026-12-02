import PropTypes from "prop-types";

function formatDate(value) {
  if (!value) return "—";
  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? String(value) : parsed.toLocaleString();
}

export default function ReservationRow({
  reservation,
  userLabel,
  resourceLabel,
  onUpdateStatus,
  onDelete,
}) {
  return (
    <li className="reservation-item">
      <div className="reservation-info">
        <div>
          <strong>{resourceLabel}</strong>{" "}
          <span className={`reservation-badge reservation-badge-${reservation.status}`}>
            {reservation.status}
          </span>
        </div>
        <div className="reservation-meta">
          <span>
            <strong>User:</strong> {userLabel}
          </span>
        </div>
        <div className="reservation-meta">
          <span>
            <strong>From:</strong> {formatDate(reservation.startTime)}
          </span>
          <span>
            <strong>To:</strong> {formatDate(reservation.endTime)}
          </span>
        </div>
      </div>

      <div className="reservation-actions">
        {reservation.status === "pending" && (
          <button
            type="button"
            onClick={() => onUpdateStatus(reservation._id, "confirmed")}
          >
            Confirm
          </button>
        )}
        {reservation.status !== "cancelled" && (
          <button
            type="button"
            onClick={() => onUpdateStatus(reservation._id, "cancelled")}
          >
            Cancel
          </button>
        )}
        <button
          type="button"
          className="btn-danger"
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
  onUpdateStatus: PropTypes.func.isRequired,
  onDelete: PropTypes.func.isRequired,
};
