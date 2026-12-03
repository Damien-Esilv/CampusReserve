import useLoans from "../hooks/useLoans";
import LoanForm from "../components/LoanForm";
import LoanRow from "../components/LoanRow";

export default function LoansPage() {
  const {
    loans,
    loading,
    error,
    statusFilter,
    setStatusFilter,
    reload,
    createLoan,
    markReturned,
    deleteLoan,
  } = useLoans();

  return (
    <section className="page-section">
      <div className="page-header">
        <h2>Loans</h2>
        <span className="page-count">{loans.length} total</span>
      </div>

      <LoanForm onCreate={createLoan} />

      <div className="toolbar">
        <div className="toolbar-group">
          <label className="toolbar-label">
            Filter by status
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="">All</option>
              <option value="checked_out">checked_out</option>
              <option value="returned">returned</option>
              <option value="overdue">overdue</option>
            </select>
          </label>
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
              onMarkReturned={markReturned}
              onDelete={deleteLoan}
            />
          ))}
        </ul>
      )}
    </section>
  );
}
