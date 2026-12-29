import { useEffect, useState } from "react";
import { apiFetch } from "../utils/api";

async function requestResource(path = "", options) {
  const res = await apiFetch(`/api/resources${path}`, options);
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body?.error || `HTTP ${res.status}`);
  }
  if (res.status !== 204) return res.json();
}

export default function useResources() {
  const [resources, setResources] = useState([]);
  const [availableOnly, setAvailableOnly] = useState(false);
  const [revision, setRevision] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    requestResource(availableOnly ? "?available=true" : "", { signal: controller.signal })
      .then(setResources)
      .catch((err) => {
        if (!controller.signal.aborted) setError(err.message);
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, [availableOnly, revision]);

  function reload() {
    setError("");
    setLoading(true);
    setRevision((value) => value + 1);
  }

  function filterAvailable(value) {
    setAvailableOnly(value);
    reload();
  }

  async function createResource(resource) {
    await requestResource("", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(resource),
    });
    reload();
  }

  async function toggleAvailability({ _id, name, category, location, capacity, status }) {
    const nextStatus = status === "available" ? "maintenance" : "available";
    await requestResource(`/${_id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, category, location, capacity, status: nextStatus }),
    });
    reload();
  }

  async function deleteResource(id) {
    await requestResource(`/${id}`, { method: "DELETE" });
    reload();
  }

  return { resources, availableOnly, filterAvailable, loading, error, reload, createResource, toggleAvailability, deleteResource };
}
