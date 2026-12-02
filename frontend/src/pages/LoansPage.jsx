import useLoans from "../hooks/useLoans";
import LoanForm from "../components/LoanForm";
import LoanRow from "../components/LoanRow";
import "./LoansPage.css";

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
      <h2>Loans</h2>

      <LoanForm onCreate={createLoan} />

      <div className="loan-toolbar">
        <label>
          Filter by status:{" "}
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

        <button type="button" onClick={reload}>
          Refresh
        </button>
      </div>

      {loading && <p>Loading loans...</p>}
      {error && <p className="status-error">Error: {error}</p>}
      {!loading && !error && loans.length === 0 && <p>No loans found.</p>}

      <ul className="loan-list">
        {loans.map((loan) => (
          <LoanRow
            key={loan._id}
            loan={loan}
            onMarkReturned={markReturned}
            onDelete={deleteLoan}
          />
        ))}
      </ul>
    </section>
  );
}
