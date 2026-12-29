import PropTypes from "prop-types";

function formatDate(value) {
  if (!value) return "—";
  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? String(value) : parsed.toLocaleString();
}

const STATUS_BADGE = {
  returned: "badge-success",
  checked_out: "badge-warning",
  overdue: "badge-danger",
};

const CONDITION_BADGE = {
  intact: "badge-success",
  damaged: "badge-danger",
  missing: "badge-danger",
};

export default function LoanRow({
  loan,
  reservationLabel,
  managerLabel,
  canManage = true,
  onMarkReturned,
  onDelete,
}) {
  const condition = loan.condition || "intact";

  return (
    <li className="entity-row">
      <div className="entity-info">
        <div className="entity-title">
          <strong>{reservationLabel}</strong>
          <span
            className={`badge ${STATUS_BADGE[loan.status] || "badge-neutral"}`}
          >
            {loan.status}
          </span>
          <span
            className={`badge ${CONDITION_BADGE[condition] || "badge-neutral"}`}
          >
            {condition}
          </span>
        </div>
        <div className="entity-meta">
          <span>
            <strong>Reservation ID:</strong> <code>#{loan.reservationId.slice(-6)}</code>
          </span>
          {managerLabel && (
            <span>
              <strong>Manager:</strong> {managerLabel}
            </span>
          )}
        </div>
        <div className="entity-meta">
          <span>
            <strong>Pickup:</strong> {formatDate(loan.pickupTime)}
          </span>
          <span>
            <strong>Return:</strong> {formatDate(loan.returnTime)}
          </span>
        </div>
      </div>

      {canManage && (
        <div className="entity-actions">
          {loan.status !== "returned" && (
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => onMarkReturned(loan._id)}
            >
              Mark Returned
            </button>
          )}
          <button
            type="button"
            className="btn btn-danger btn-sm"
            onClick={() => onDelete(loan._id)}
          >
            Delete
          </button>
        </div>
      )}
    </li>
  );
}

LoanRow.propTypes = {
  loan: PropTypes.shape({
    _id: PropTypes.string.isRequired,
    reservationId: PropTypes.string.isRequired,
    managerId: PropTypes.string,
    pickupTime: PropTypes.string.isRequired,
    returnTime: PropTypes.string,
    condition: PropTypes.oneOf(["intact", "damaged", "missing"]),
    status: PropTypes.oneOf(["checked_out", "returned", "overdue"]).isRequired,
  }).isRequired,
  reservationLabel: PropTypes.string.isRequired,
  managerLabel: PropTypes.string,
  canManage: PropTypes.bool,
  onMarkReturned: PropTypes.func.isRequired,
  onDelete: PropTypes.func.isRequired,
};
