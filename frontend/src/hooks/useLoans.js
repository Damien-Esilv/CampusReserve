import { useCallback, useEffect, useState } from "react";

async function readErrorMessage(res) {
  try {
    const body = await res.json();
    if (body?.error) return body.error;
  } catch {
    // Ignore non-JSON error responses
  }
  return `HTTP ${res.status}`;
}

async function fetchLoansFromApi(status) {
  const url = status
    ? `/api/loans?status=${encodeURIComponent(status)}`
    : "/api/loans";
  const res = await fetch(url);
  if (!res.ok) {
    throw new Error(await readErrorMessage(res));
  }
  const data = await res.json();
  return Array.isArray(data) ? data : [];
}

/**
 * Custom hook managing CRUD operations and filter state for /api/loans.
 */
export default function useLoans() {
  const [loans, setLoans] = useState([]);
  const [statusFilter, setStatusFilterState] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;

    fetchLoansFromApi(statusFilter)
      .then((data) => {
        if (!cancelled) {
          setLoans(data);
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

  function setStatusFilter(nextStatus) {
    setError("");
    setLoading(true);
    setStatusFilterState(nextStatus);
  }

  const reload = useCallback(async () => {
    try {
      setError("");
      setLoading(true);
      const data = await fetchLoansFromApi(statusFilter);
      setLoans(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [statusFilter]);

  async function createLoan(payload) {
    const res = await fetch("/api/loans", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (!res.ok) {
      throw new Error(await readErrorMessage(res));
    }
    const created = await res.json();
    if (!statusFilter || created.status === statusFilter) {
      setLoans((prev) => [created, ...prev]);
    }
    return created;
  }

  async function markReturned(id) {
    setError("");
    const res = await fetch(`/api/loans/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: "returned" }),
    });
    if (!res.ok) {
      const msg = await readErrorMessage(res);
      setError(msg);
      return;
    }
    const updated = await res.json();
    setLoans((prev) => {
      if (statusFilter && updated.status !== statusFilter) {
        return prev.filter((item) => item._id !== id);
      }
      return prev.map((item) => (item._id === id ? updated : item));
    });
  }

  async function deleteLoan(id) {
    setError("");
    const res = await fetch(`/api/loans/${id}`, { method: "DELETE" });
    if (!res.ok) {
      const msg = await readErrorMessage(res);
      setError(msg);
      return;
    }
    setLoans((prev) => prev.filter((item) => item._id !== id));
  }

  return {
    loans,
    loading,
    error,
    statusFilter,
    setStatusFilter,
    reload,
    createLoan,
    markReturned,
    deleteLoan,
  };
}
