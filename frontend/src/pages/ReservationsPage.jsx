import useAuth from "../hooks/useAuth";
import useReservations from "../hooks/useReservations";
import ReservationForm from "../components/ReservationForm";
import ReservationRow from "../components/ReservationRow";
import Select from "../components/Select";

const STATUS_FILTER_OPTIONS = [
  { value: "", label: "All" },
  { value: "pending", label: "pending" },
  { value: "confirmed", label: "confirmed" },
  { value: "cancelled", label: "cancelled" },
];

export default function ReservationsPage() {
  const { user, hasRole } = useAuth();
  const canManage = hasRole("admin", "manager");
  const {
    reservations,
    users,
    resources,
    loading,
    error,
    statusFilter,
    setStatusFilter,
    reload,
    createReservation,
    updateStatus,
    deleteReservation,
  } = useReservations();

  const userById = new Map(users.map((u) => [u._id, `${u.name} (${u.role})`]));
  if (user && !userById.has(user._id)) {
    userById.set(user._id, `${user.name} (${user.role})`);
  }
  const resourceById = new Map(
    resources.map((r) => [r._id, `${r.name} (${r.category})`])
  );

  return (
    <section className="page-section">
      <div className="page-header">
        <h2>Reservations</h2>
        <span className="page-count">{reservations.length} total</span>
      </div>

      <ReservationForm
        users={users}
        resources={resources}
        currentUser={user}
        canManage={canManage}
        onCreate={createReservation}
      />

      <div className="toolbar">
        <div className="toolbar-group">
          <span className="toolbar-label">
            Filter by status
            <Select
              value={statusFilter}
              onChange={setStatusFilter}
              options={STATUS_FILTER_OPTIONS}
              ariaLabel="Filter reservations by status"
            />
          </span>
        </div>

        <button type="button" className="btn btn-secondary" onClick={reload}>
          Refresh
        </button>
      </div>

      {loading && <p className="empty-state">Loading reservations...</p>}
      {error && (
        <p className="alert-error" role="alert">
          Error: {error}
        </p>
      )}
      {!loading && !error && reservations.length === 0 && (
        <p className="empty-state">No reservations found.</p>
      )}

      {!loading && !error && reservations.length > 0 && (
        <ul className="entity-list">
          {reservations.map((reservation) => (
            <ReservationRow
              key={reservation._id}
              reservation={reservation}
              userLabel={userById.get(reservation.userId) ?? reservation.userId}
              resourceLabel={
                resourceById.get(reservation.resourceId) ?? reservation.resourceId
              }
              onUpdateStatus={updateStatus}
              onDelete={deleteReservation}
              canConfirm={canManage}
            />
          ))}
        </ul>
      )}
    </section>
  );
}
