import { useState } from "react";
import PropTypes from "prop-types";
import Select from "./Select";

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

export default function ReservationForm({
  users,
  resources,
  currentUser,
  canManage = true,
  onCreate,
}) {
  const [userId, setUserId] = useState("");
  const [resourceId, setResourceId] = useState("");
  const [startTime, setStartTime] = useState(() => nextHour(1));
  const [endTime, setEndTime] = useState(() => nextHour(2));
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState("");

  const userOptions = [
    { value: "", label: "-- Select user --" },
    ...users.map((u) => ({ value: u._id, label: `${u.name} (${u.role})` })),
  ];

  const resourceOptions = [
    { value: "", label: "-- Select resource --" },
    ...resources.map((r) => ({
      value: r._id,
      label: `${r.name} (${r.category})`,
    })),
  ];

  async function handleSubmit(e) {
    e.preventDefault();
    setFormError("");

    const effectiveUserId = canManage ? userId : currentUser?._id;
    if (!effectiveUserId || !resourceId || !startTime || !endTime) {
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
        userId: effectiveUserId,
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
        {canManage && (
          <div className="field">
            <span>User *</span>
            <Select
              value={userId}
              onChange={setUserId}
              options={userOptions}
              ariaLabel="Select user"
            />
          </div>
        )}

        <div className="field">
          <span>Resource *</span>
          <Select
            value={resourceId}
            onChange={setResourceId}
            options={resourceOptions}
            ariaLabel="Select resource"
          />
        </div>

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
  currentUser: PropTypes.shape({
    _id: PropTypes.string.isRequired,
    name: PropTypes.string,
    role: PropTypes.string,
  }),
  canManage: PropTypes.bool,
  onCreate: PropTypes.func.isRequired,
};
