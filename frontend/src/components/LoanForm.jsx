import { useEffect, useState } from "react";
import PropTypes from "prop-types";

function toLocalInputValue(date = new Date()) {
  const offsetMs = date.getTimezoneOffset() * 60000;
  return new Date(date.getTime() - offsetMs).toISOString().slice(0, 16);
}

export default function LoanForm({ onCreate }) {
  const [reservationId, setReservationId] = useState("");
  const [managerId, setManagerId] = useState("");
  const [pickupTime, setPickupTime] = useState(() => toLocalInputValue());
  const [condition, setCondition] = useState("intact");
  const [status, setStatus] = useState("checked_out");
  const [reservations, setReservations] = useState([]);
  const [users, setUsers] = useState([]);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState("");

  useEffect(() => {
    fetch("/api/reservations")
      .then((res) => (res.ok ? res.json() : []))
      .then((data) => setReservations(Array.isArray(data) ? data : []))
      .catch(() => setReservations([]));

    fetch("/api/users")
      .then((res) => (res.ok ? res.json() : []))
      .then((data) => setUsers(Array.isArray(data) ? data : []))
      .catch(() => setUsers([]));
  }, []);

  async function handleSubmit(e) {
    e.preventDefault();
    setFormError("");

    if (!reservationId.trim() || !pickupTime) {
      setFormError("reservationId and pickupTime are required.");
      return;
    }

    try {
      setSubmitting(true);
      await onCreate({
        reservationId: reservationId.trim(),
        managerId: managerId.trim() || null,
        pickupTime: new Date(pickupTime).toISOString(),
        condition,
        status,
      });
      setReservationId("");
      setManagerId("");
      setPickupTime(toLocalInputValue());
      setCondition("intact");
      setStatus("checked_out");
    } catch (err) {
      setFormError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form className="card form-card" onSubmit={handleSubmit}>
      <h3>Register a Loan (Check-Out)</h3>

      {formError && (
        <p className="alert-error" role="alert">
          {formError}
        </p>
      )}

      <div className="form-grid">
        <label className="field">
          Reservation *
          {reservations.length > 0 ? (
            <select
              value={reservationId}
              onChange={(e) => setReservationId(e.target.value)}
              required
            >
              <option value="">-- Select reservation --</option>
              {reservations.map((r) => (
                <option key={r._id} value={r._id}>
                  {r._id.slice(-6)} ({r.status} -{" "}
                  {new Date(r.startTime).toLocaleDateString()})
                </option>
              ))}
            </select>
          ) : (
            <input
              type="text"
              value={reservationId}
              onChange={(e) => setReservationId(e.target.value)}
              placeholder="Reservation ObjectId"
              required
            />
          )}
        </label>

        <label className="field">
          Manager (optional)
          {users.length > 0 ? (
            <select
              value={managerId}
              onChange={(e) => setManagerId(e.target.value)}
            >
              <option value="">-- None --</option>
              {users.map((u) => (
                <option key={u._id} value={u._id}>
                  {u.name} ({u.role})
                </option>
              ))}
            </select>
          ) : (
            <input
              type="text"
              value={managerId}
              onChange={(e) => setManagerId(e.target.value)}
              placeholder="Manager ObjectId (optional)"
            />
          )}
        </label>

        <label className="field">
          Pickup Time *
          <input
            type="datetime-local"
            value={pickupTime}
            onChange={(e) => setPickupTime(e.target.value)}
            required
          />
        </label>

        <label className="field">
          Condition
          <select
            value={condition}
            onChange={(e) => setCondition(e.target.value)}
          >
            <option value="intact">intact</option>
            <option value="damaged">damaged</option>
            <option value="missing">missing</option>
          </select>
        </label>

        <label className="field">
          Status
          <select value={status} onChange={(e) => setStatus(e.target.value)}>
            <option value="checked_out">checked_out</option>
            <option value="returned">returned</option>
            <option value="overdue">overdue</option>
          </select>
        </label>
      </div>

      <button type="submit" className="btn btn-primary" disabled={submitting}>
        {submitting ? "Adding..." : "Add Loan"}
      </button>
    </form>
  );
}

LoanForm.propTypes = {
  onCreate: PropTypes.func.isRequired,
};
