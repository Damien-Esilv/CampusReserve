import { useState } from "react";
import PropTypes from "prop-types";

function toLocalInputValue(date) {
  const offsetMs = date.getTimezoneOffset() * 60000;
  return new Date(date.getTime() - offsetMs).toISOString().slice(0, 16);
}

function nextHour(hoursToAdd = 1) {
  const date = new Date();
  date.setMinutes(0, 0, 0);
  date.setHours(date.getHours() + hoursToAdd);
  return toLocalInputValue(date);
}

export default function ReservationForm({ users, resources, onCreate }) {
  const [userId, setUserId] = useState("");
  const [resourceId, setResourceId] = useState("");
  const [startTime, setStartTime] = useState(() => nextHour(1));
  const [endTime, setEndTime] = useState(() => nextHour(2));
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState("");

  async function handleSubmit(e) {
    e.preventDefault();
    setFormError("");

    if (!userId || !resourceId || !startTime || !endTime) {
      setFormError("User, resource, start and end are required.");
      return;
    }
    if (new Date(endTime) <= new Date(startTime)) {
      setFormError("The end must be after the start.");
      return;
    }

    try {
      setSubmitting(true);
      await onCreate({
        userId,
        resourceId,
        startTime: new Date(startTime).toISOString(),
        endTime: new Date(endTime).toISOString(),
      });
      setUserId("");
      setResourceId("");
      setStartTime(nextHour(1));
      setEndTime(nextHour(2));
    } catch (err) {
      setFormError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form className="card form-card" onSubmit={handleSubmit}>
      <h3>New Reservation</h3>

      {formError && (
        <p className="alert-error" role="alert">
          {formError}
        </p>
      )}

      <div className="form-grid">
        <label className="field">
          User *
          <select
            value={userId}
            onChange={(e) => setUserId(e.target.value)}
            required
          >
            <option value="">-- Select user --</option>
            {users.map((u) => (
              <option key={u._id} value={u._id}>
                {u.name} ({u.role})
              </option>
            ))}
          </select>
        </label>

        <label className="field">
          Resource *
          <select
            value={resourceId}
            onChange={(e) => setResourceId(e.target.value)}
            required
          >
            <option value="">-- Select resource --</option>
            {resources.map((r) => (
              <option key={r._id} value={r._id}>
                {r.name} ({r.category})
              </option>
            ))}
          </select>
        </label>

        <label className="field">
          Start *
          <input
            type="datetime-local"
            value={startTime}
            onChange={(e) => setStartTime(e.target.value)}
            required
          />
        </label>

        <label className="field">
          End *
          <input
            type="datetime-local"
            value={endTime}
            onChange={(e) => setEndTime(e.target.value)}
            required
          />
        </label>
      </div>

      <button type="submit" className="btn btn-primary" disabled={submitting}>
        {submitting ? "Adding..." : "Add Reservation"}
      </button>
    </form>
  );
}

ReservationForm.propTypes = {
  users: PropTypes.arrayOf(
    PropTypes.shape({
      _id: PropTypes.string.isRequired,
      name: PropTypes.string.isRequired,
      role: PropTypes.string,
    })
  ).isRequired,
  resources: PropTypes.arrayOf(
    PropTypes.shape({
      _id: PropTypes.string.isRequired,
      name: PropTypes.string.isRequired,
      category: PropTypes.string,
    })
  ).isRequired,
  onCreate: PropTypes.func.isRequired,
};
