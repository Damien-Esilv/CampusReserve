import ResourceForm from "../components/ResourceForm";
import ResourceRow from "../components/ResourceRow";
import useResources from "../hooks/useResources";
import "./LoansPage.css";

export default function ResourcesPage() {
  const { resources, availableOnly, filterAvailable, loading, error, reload, createResource, toggleAvailability, deleteResource } = useResources();

  return (
    <section className="page-section">
      <h2>Resources</h2>
      <ResourceForm onCreate={createResource} />
      <div className="loan-toolbar">
        <label>
          <input type="checkbox" checked={availableOnly} onChange={(e) => filterAvailable(e.target.checked)} />
          {" "}Available only
        </label>
        <button type="button" onClick={reload}>Refresh</button>
      </div>
      {loading && <p>Loading resources...</p>}
      {error && <p className="status-error" role="alert">{error}</p>}
      {!loading && !error && resources.length === 0 && <p>No resources found.</p>}
      {!loading && !error && (
        <ul className="loan-list">
          {resources.map((resource) => (
            <ResourceRow key={resource._id} resource={resource} onToggle={toggleAvailability} onDelete={deleteResource} />
          ))}
        </ul>
      )}
    </section>
  );
}
