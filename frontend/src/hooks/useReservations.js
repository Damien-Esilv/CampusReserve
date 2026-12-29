import { useCallback, useEffect, useState } from "react";
import { apiFetch } from "../utils/api";
import useAuth from "./useAuth";

async function readErrorMessage(res) {
  try {
    const body = await res.json();
    if (body?.error) return body.error;
  } catch {
    // Ignore non-JSON error responses
  }
  return `HTTP ${res.status}`;
}

async function fetchList(url) {
  const res = await apiFetch(url);
  if (!res.ok) {
    throw new Error(await readErrorMessage(res));
  }
  const data = await res.json();
  return Array.isArray(data) ? data : [];
}

function reservationsUrl(status) {
  return status
    ? `/api/reservations?status=${encodeURIComponent(status)}`
    : "/api/reservations";
}

/**
 * Custom hook managing CRUD operations and filter state for /api/reservations.
 * It also loads users and resources so the UI can show names instead of ObjectIds.
 */
export default function useReservations() {
  const { hasRole } = useAuth();
  const canListUsers = hasRole("admin", "manager");
  const [reservations, setReservations] = useState([]);
  const [users, setUsers] = useState([]);
  const [resources, setResources] = useState([]);
  const [statusFilter, setStatusFilterState] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;

    fetchList(reservationsUrl(statusFilter))
      .then((data) => {
        if (!cancelled) {
          setReservations(data);
          setError("");
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setError(err.message);
        }
      })
      .finally(() => {
        if (!cancelled) {
          setLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [statusFilter]);

  // Users and resources only feed the form and the labels: a failure here is not fatal
  useEffect(() => {
    let cancelled = false;

    if (canListUsers) {
      fetchList("/api/users")
        .then((data) => !cancelled && setUsers(data))
        .catch(() => !cancelled && setUsers([]));
    }
    fetchList("/api/resources")
      .then((data) => !cancelled && setResources(data))
      .catch(() => !cancelled && setResources([]));

    return () => {
      cancelled = true;
    };
  }, [canListUsers]);

  function setStatusFilter(nextStatus) {
    setError("");
    setLoading(true);
    setStatusFilterState(nextStatus);
  }

  const reload = useCallback(async () => {
    try {
      setError("");
      setLoading(true);
      setReservations(await fetchList(reservationsUrl(statusFilter)));
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [statusFilter]);

  async function createReservation(payload) {
    const res = await apiFetch("/api/reservations", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (!res.ok) {
      throw new Error(await readErrorMessage(res));
    }
    const created = await res.json();
    if (!statusFilter || created.status === statusFilter) {
      setReservations((prev) => [...prev, created]);
    }
    return created;
  }

  async function updateStatus(id, status) {
    setError("");
    const res = await apiFetch(`/api/reservations/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    if (!res.ok) {
      setError(await readErrorMessage(res));
      return;
    }
    const updated = await res.json();
    setReservations((prev) => {
      if (statusFilter && updated.status !== statusFilter) {
        return prev.filter((item) => item._id !== id);
      }
      return prev.map((item) => (item._id === id ? updated : item));
    });
  }

  async function deleteReservation(id) {
    setError("");
    const res = await apiFetch(`/api/reservations/${id}`, { method: "DELETE" });
    if (!res.ok) {
      setError(await readErrorMessage(res));
      return;
    }
    setReservations((prev) => prev.filter((item) => item._id !== id));
  }

  return {
    reservations,
    users: canListUsers ? users : [],
    resources,
    loading,
    error,
    statusFilter,
    setStatusFilter,
    reload,
    createReservation,
    updateStatus,
    deleteReservation,
  };
}
