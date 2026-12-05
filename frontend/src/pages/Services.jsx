import useFetch from '../services/useFetch';
import State from '../components/State';

export default function Services() {
  const { data, loading, error } = useFetch('/assistance/categories');
  return (
    <div className="container mt-4">
      <h1>Services we coordinate</h1>
      <p className="fs-5">Describe your problem and CARELINK finds the type of help needed, then nearby people who can provide it.</p>
      <State loading={loading} error={error}>
        <div className="row g-3">
          {data && data.categories.map((c) => (
            <div className="col-md-6 col-lg-4" key={c._id}>
              <div className="step-card">
                <h5>{c.name}</h5>
                <p>{c.description}</p>
                <small className="text-muted">Typical help: {c.recommendedServices.join(', ')}</small>
              </div>
            </div>
          ))}
        </div>
      </State>
    </div>
  );
}
