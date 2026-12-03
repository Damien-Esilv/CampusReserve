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

export default function LoanRow({ loan, onMarkReturned, onDelete }) {
  const condition = loan.condition || "intact";

  return (
    <li className="entity-row">
      <div className="entity-info">
        <div className="entity-title">
          <strong>Loan #{loan._id.slice(-6)}</strong>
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
            <strong>Reservation:</strong> <code>{loan.reservationId}</code>
          </span>
          {loan.managerId && (
            <span>
              <strong>Manager:</strong> <code>{loan.managerId}</code>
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
  onMarkReturned: PropTypes.func.isRequired,
  onDelete: PropTypes.func.isRequired,
};
