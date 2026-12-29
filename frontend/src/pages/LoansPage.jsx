import useAuth from "../hooks/useAuth";
import useLoans from "../hooks/useLoans";
import LoanForm from "../components/LoanForm";
import LoanRow from "../components/LoanRow";
import Select from "../components/Select";

const STATUS_FILTER_OPTIONS = [
  { value: "", label: "All" },
  { value: "checked_out", label: "checked_out" },
  { value: "returned", label: "returned" },
  { value: "overdue", label: "overdue" },
];

export default function LoansPage() {
  const { user, hasRole } = useAuth();
  const canManage = hasRole("admin", "manager");
  const {
    loans,
    reservations,
    users,
    resources,
    loading,
    error,
    statusFilter,
    setStatusFilter,
    reload,
    createLoan,
    markReturned,
    deleteLoan,
  } = useLoans();

  const userById = new Map(users.map((u) => [u._id, `${u.name} (${u.role})`]));
  const userNameById = new Map(users.map((u) => [u._id, u.name]));
  if (user && !userById.has(user._id)) {
    userById.set(user._id, `${user.name} (${user.role})`);
    userNameById.set(user._id, user.name);
  }
  const resourceNameById = new Map(resources.map((r) => [r._id, r.name]));

  const reservationLabelById = new Map(
    reservations.map((r) => {
      const resName = resourceNameById.get(r.resourceId) || "Resource";
      const uName = userNameById.get(r.userId) || "User";
      const dateStr = new Date(r.startTime).toLocaleDateString();
      return [r._id, `${resName} — ${uName} (${dateStr})`];
    })
  );

  return (
    <section className="page-section">
      <div className="page-header">
        <h2>Loans</h2>
        <span className="page-count">{loans.length} total</span>
      </div>

      {canManage && (
        <LoanForm
          reservations={reservations}
          users={users}
          reservationLabelById={reservationLabelById}
          onCreate={createLoan}
        />
      )}

      <div className="toolbar">
        <div className="toolbar-group">
          <span className="toolbar-label">
            Filter by status
            <Select
              value={statusFilter}
              onChange={setStatusFilter}
              options={STATUS_FILTER_OPTIONS}
              ariaLabel="Filter loans by status"
            />
          </span>
        </div>

        <button type="button" className="btn btn-secondary" onClick={reload}>
          Refresh
        </button>
      </div>

      {loading && <p className="empty-state">Loading loans...</p>}
      {error && (
        <p className="alert-error" role="alert">
          Error: {error}
        </p>
      )}
      {!loading && !error && loans.length === 0 && (
        <p className="empty-state">No loans found.</p>
      )}

      {!loading && !error && loans.length > 0 && (
        <ul className="entity-list">
          {loans.map((loan) => (
            <LoanRow
              key={loan._id}
              loan={loan}
              reservationLabel={
                reservationLabelById.get(loan.reservationId) ??
                `#${loan.reservationId.slice(-6)}`
              }
              managerLabel={
                loan.managerId
                  ? (userById.get(loan.managerId) ?? `#${loan.managerId.slice(-6)}`)
                  : ""
              }
              canManage={canManage}
              onMarkReturned={markReturned}
              onDelete={deleteLoan}
            />
          ))}
        </ul>
      )}
    </section>
  );
}
