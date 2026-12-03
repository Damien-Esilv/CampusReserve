import ResourceForm from "../components/ResourceForm";
import ResourceRow from "../components/ResourceRow";
import useResources from "../hooks/useResources";

export default function ResourcesPage() {
  const {
    resources,
    availableOnly,
    filterAvailable,
    loading,
    error,
    reload,
    createResource,
    toggleAvailability,
    deleteResource,
  } = useResources();

  return (
    <section className="page-section">
      <div className="page-header">
        <h2>Resources</h2>
        <span className="page-count">{resources.length} total</span>
      </div>

      <ResourceForm onCreate={createResource} />

      <div className="toolbar">
        <div className="toolbar-group">
          <label className="checkbox-pill">
            <input
              type="checkbox"
              checked={availableOnly}
              onChange={(e) => filterAvailable(e.target.checked)}
            />
            Available only
          </label>
        </div>

        <button type="button" className="btn btn-secondary" onClick={reload}>
          Refresh
        </button>
      </div>

      {loading && <p className="empty-state">Loading resources...</p>}
      {error && (
        <p className="alert-error" role="alert">
          Error: {error}
        </p>
      )}
      {!loading && !error && resources.length === 0 && (
        <p className="empty-state">No resources found.</p>
      )}

      {!loading && !error && resources.length > 0 && (
        <ul className="entity-list">
          {resources.map((resource) => (
            <ResourceRow
              key={resource._id}
              resource={resource}
              onToggle={toggleAvailability}
              onDelete={deleteResource}
            />
          ))}
        </ul>
      )}
    </section>
  );
}
