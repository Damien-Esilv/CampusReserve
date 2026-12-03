import { useState } from "react";
import PropTypes from "prop-types";
import Select from "./Select";

function toLocalInputValue(date = new Date()) {
  const offsetMs = date.getTimezoneOffset() * 60000;
  return new Date(date.getTime() - offsetMs).toISOString().slice(0, 16);
}

const CONDITION_OPTIONS = [
  { value: "intact", label: "intact" },
  { value: "damaged", label: "damaged" },
  { value: "missing", label: "missing" },
];

const STATUS_OPTIONS = [
  { value: "checked_out", label: "checked_out" },
  { value: "returned", label: "returned" },
  { value: "overdue", label: "overdue" },
];

export default function LoanForm({
  reservations,
  users,
  reservationLabelById,
  onCreate,
}) {
  const [reservationId, setReservationId] = useState("");
  const [managerId, setManagerId] = useState("");
  const [pickupTime, setPickupTime] = useState(() => toLocalInputValue());
  const [condition, setCondition] = useState("intact");
  const [status, setStatus] = useState("checked_out");
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState("");

  const reservationOptions = [
    { value: "", label: "-- Select reservation --" },
    ...reservations.map((r) => ({
      value: r._id,
      label:
        reservationLabelById.get(r._id) ||
        `#${r._id.slice(-6)} (${r.status})`,
    })),
  ];

  const managerOptions = [
    { value: "", label: "-- None --" },
    ...users.map((u) => ({
      value: u._id,
      label: `${u.name} (${u.role})`,
    })),
  ];

  async function handleSubmit(e) {
    e.preventDefault();
    setFormError("");

    if (!reservationId.trim() || !pickupTime) {
      setFormError("Reservation and pickup time are required.");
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
        <div className="field">
          <span>Reservation *</span>
          {reservations.length > 0 ? (
            <Select
              value={reservationId}
              onChange={setReservationId}
              options={reservationOptions}
              ariaLabel="Select reservation"
            />
          ) : (
            <input
              type="text"
              value={reservationId}
              onChange={(e) => setReservationId(e.target.value)}
              placeholder="Reservation ObjectId"
              required
            />
          )}
        </div>

        <div className="field">
          <span>Manager (optional)</span>
          {users.length > 0 ? (
            <Select
              value={managerId}
              onChange={setManagerId}
              options={managerOptions}
              ariaLabel="Select manager"
            />
          ) : (
            <input
              type="text"
              value={managerId}
              onChange={(e) => setManagerId(e.target.value)}
              placeholder="Manager ObjectId (optional)"
            />
          )}
        </div>

        <label className="field">
          Pickup Time *
          <input
            type="datetime-local"
            value={pickupTime}
            onChange={(e) => setPickupTime(e.target.value)}
            required
          />
        </label>

        <div className="field">
          <span>Condition</span>
          <Select
            value={condition}
            onChange={setCondition}
            options={CONDITION_OPTIONS}
            ariaLabel="Select condition"
          />
        </div>

        <div className="field">
          <span>Status</span>
          <Select
            value={status}
            onChange={setStatus}
            options={STATUS_OPTIONS}
            ariaLabel="Select status"
          />
        </div>
      </div>

      <button type="submit" className="btn btn-primary" disabled={submitting}>
        {submitting ? "Adding..." : "Add Loan"}
      </button>
    </form>
  );
}

LoanForm.propTypes = {
  reservations: PropTypes.arrayOf(
    PropTypes.shape({
      _id: PropTypes.string.isRequired,
      status: PropTypes.string,
    })
  ).isRequired,
  users: PropTypes.arrayOf(
    PropTypes.shape({
      _id: PropTypes.string.isRequired,
      name: PropTypes.string.isRequired,
      role: PropTypes.string,
    })
  ).isRequired,
  reservationLabelById: PropTypes.instanceOf(Map).isRequired,
  onCreate: PropTypes.func.isRequired,
};
