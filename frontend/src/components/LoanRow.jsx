import PropTypes from "prop-types";

function formatDate(value) {
  if (!value) return "—";
  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? String(value) : parsed.toLocaleString();
}

export default function LoanRow({ loan, onMarkReturned, onDelete }) {
  return (
    <li className="loan-item">
      <div className="loan-info">
        <div>
          <strong>Status:</strong> {loan.status} | <strong>Condition:</strong>{" "}
          {loan.condition || "intact"}
        </div>
        <div className="loan-meta">
          <span>
            <strong>Reservation:</strong> <code>{loan.reservationId}</code>
          </span>
          {loan.managerId && (
            <span>
              <strong>Manager:</strong> <code>{loan.managerId}</code>
            </span>
          )}
        </div>
        <div className="loan-meta">
          <span>
            <strong>Pickup:</strong> {formatDate(loan.pickupTime)}
          </span>
          <span>
            <strong>Return:</strong> {formatDate(loan.returnTime)}
          </span>
        </div>
      </div>

      <div className="loan-actions">
        {loan.status !== "returned" && (
          <button type="button" onClick={() => onMarkReturned(loan._id)}>
            Mark Returned
          </button>
        )}
        <button
          type="button"
          className="btn-danger"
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
