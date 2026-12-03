import { useState } from "react";
import PropTypes from "prop-types";
import Select from "./Select";

const emptyResource = {
  name: "",
  category: "",
  location: "",
  capacity: "1",
  status: "available",
};

const STATUS_OPTIONS = [
  { value: "available", label: "available" },
  { value: "maintenance", label: "maintenance" },
];

export default function ResourceForm({ onCreate }) {
  const [form, setForm] = useState(emptyResource);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  function changeField(e) {
    const { name, value } = e.target;
    setForm((previous) => ({ ...previous, [name]: value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      await onCreate({ ...form, capacity: Number(form.capacity) });
      setForm(emptyResource);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form className="card form-card" onSubmit={handleSubmit}>
      <h3>Add a Resource</h3>
      {error && (
        <p className="alert-error" role="alert">
          {error}
        </p>
      )}

      <div className="form-grid">
        <label className="field">
          Name *
          <input
            name="name"
            value={form.name}
            onChange={changeField}
            placeholder="e.g. Salle TD 204"
            required
          />
        </label>
        <label className="field">
          Category *
          <input
            name="category"
            value={form.category}
            onChange={changeField}
            placeholder="room or equipment"
            required
          />
        </label>
        <label className="field">
          Location *
          <input
            name="location"
            value={form.location}
            onChange={changeField}
            placeholder="e.g. Batiment B"
            required
          />
        </label>
        <label className="field">
          Capacity *
          <input
            type="number"
            min="1"
            step="1"
            name="capacity"
            value={form.capacity}
            onChange={changeField}
            required
          />
        </label>
        <div className="field">
          <span>Status</span>
          <Select
            value={form.status}
            onChange={(val) => setForm((prev) => ({ ...prev, status: val }))}
            options={STATUS_OPTIONS}
            ariaLabel="Select resource status"
          />
        </div>
      </div>

      <button type="submit" className="btn btn-primary" disabled={submitting}>
        {submitting ? "Adding..." : "Add Resource"}
      </button>
    </form>
  );
}

ResourceForm.propTypes = { onCreate: PropTypes.func.isRequired };
