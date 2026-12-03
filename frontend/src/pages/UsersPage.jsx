import useUsers from "../hooks/useUsers";
import UserRow from "../components/UserRow";
import UserForm from "../components/UserForm";

export default function UsersPage() {
  const {
    users,
    loading,
    error,
    reload,
    addUser,
    deleteUser,
    toggleStatus,
  } = useUsers();

  return (
    <section className="page-section">
      <div className="page-header">
        <h2>Users</h2>
        <span className="page-count">{users.length} total</span>
      </div>

      <UserForm onCreated={addUser} />

      <div className="toolbar">
        <div className="toolbar-group" />
        <button type="button" className="btn btn-secondary" onClick={reload}>
          Refresh
        </button>
      </div>

      {loading && <p className="empty-state">Loading users...</p>}
      {error && (
        <p className="alert-error" role="alert">
          Error: {error}
        </p>
      )}
      {!loading && !error && users.length === 0 && (
        <p className="empty-state">No users found.</p>
      )}

      {!loading && !error && users.length > 0 && (
        <ul className="entity-list">
          {users.map((u) => (
            <UserRow
              key={u._id}
              user={u}
              onDelete={deleteUser}
              onToggleStatus={toggleStatus}
            />
          ))}
        </ul>
      )}
    </section>
  );
}
