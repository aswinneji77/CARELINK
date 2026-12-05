// Shows a loading message or an error instead of the page content
export default function State({ loading, error, children }) {
  if (loading) return <p className="text-muted fs-5">Loading...</p>;
  if (error) return <div className="notice notice-danger">{error}</div>;
  return children;
}
