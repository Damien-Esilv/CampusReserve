import useUsers from "../hooks/useUsers";
import UserRow from "../components/UserRow";
import UserForm from "../components/UserForm";

export default function UsersPages() {
  const {
    users,
    loading,
    error,
    reload,
    addUser,
    deleteUser,
    toggleStatus,
  } = useUsers();

  if (loading) return <p>Loading users...</p>;
  if (error) return <p style={{ color: "red" }}>Error: {error}</p>;

  return (
    <div>
      <h2>Users</h2>

      <UserForm onCreated={addUser} />
      <br />

      <button onClick={reload}>Refresh</button>

      <ul>
        {users.map((u) => (
          <UserRow
            key={u._id}
            user={u}
            onDelete={deleteUser}
            onToggleStatus={toggleStatus}
          />
        ))}
      </ul>
    </div>
  );
}
