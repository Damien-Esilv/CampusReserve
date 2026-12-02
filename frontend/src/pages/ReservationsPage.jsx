import useReservations from "../hooks/useReservations";
import ReservationForm from "../components/ReservationForm";
import ReservationRow from "../components/ReservationRow";
import "./ReservationsPage.css";

export default function ReservationsPage() {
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
  const resourceById = new Map(
    resources.map((r) => [r._id, `${r.name} (${r.category})`])
  );

  return (
    <section className="page-section">
      <h2>Reservations</h2>

      <ReservationForm
        users={users}
        resources={resources}
        onCreate={createReservation}
      />

      <div className="reservation-toolbar">
        <label>
          Filter by status:{" "}
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="">All</option>
            <option value="pending">pending</option>
            <option value="confirmed">confirmed</option>
            <option value="cancelled">cancelled</option>
          </select>
        </label>

        <button type="button" onClick={reload}>
          Refresh
        </button>
      </div>

      {loading && <p>Loading reservations...</p>}
      {error && <p className="status-error">Error: {error}</p>}
      {!loading && !error && reservations.length === 0 && (
        <p>No reservations found.</p>
      )}

      <ul className="reservation-list">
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
          />
        ))}
      </ul>
    </section>
  );
}
