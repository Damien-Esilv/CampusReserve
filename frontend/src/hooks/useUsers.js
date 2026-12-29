import { useEffect, useState } from "react";
import { apiFetch } from "../utils/api";

async function fetchUsers() {
  const res = await apiFetch("/api/users");
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json();
}

export default function useUsers() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function loadUsers() {
    try {
      setError("");
      setLoading(true);
      const data = await fetchUsers();
      setUsers(data);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }

  async function addUser(newUser) {
    try {
      setError("");
      const res = await apiFetch("/api/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newUser),
      });
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        throw new Error(body?.error || `HTTP ${res.status}`);
      }
      const created = await res.json();
      setUsers((prev) => [...prev, created]);
    } catch (e) {
      setError(e.message);
    }
  }

  async function deleteUser(id) {
    try {
      setError("");
      const res = await apiFetch(`/api/users/${id}`, { method: "DELETE" });
      if (res.ok) {
        setUsers((prev) => prev.filter((u) => u._id !== id));
      }
    } catch (e) {
      setError(e.message);
    }
  }

  async function toggleStatus(id, currentStatus) {
    const nextStatus = currentStatus === "active" ? "inactive" : "active";
    try {
      setError("");
      const res = await apiFetch(`/api/users/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: nextStatus }),
      });
      if (res.ok) {
        const updated = await res.json();
        setUsers((prev) => prev.map((u) => (u._id === id ? updated : u)));
      }
    } catch (e) {
      setError(e.message);
    }
  }

  useEffect(() => {
    let cancelled = false;

    fetchUsers()
      .then((data) => {
        if (!cancelled) {
          setUsers(data);
          setError("");
        }
      })
      .catch((e) => {
        if (!cancelled) {
          setError(e.message);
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
  }, []);

  return {
    users,
    loading,
    error,
    reload: loadUsers,
    addUser,
    deleteUser,
    toggleStatus,
  };
}
