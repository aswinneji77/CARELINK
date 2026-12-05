// Shows matched volunteers / providers, e.g. "ABC Auto Care - 1.8 km away - Available - Mechanic"
export default function HelperList({ title, helpers }) {
  return (
    <div className="mb-3">
      <h5>{title}</h5>
      {helpers.length === 0 ? (
        <p className="text-muted mb-0">None available nearby right now.</p>
      ) : helpers.map((h) => (
        <div className="helper-row" key={h.id}>
          <div>
            <strong>{h.name}</strong>
            <div className="text-muted">{h.service}{h.serviceArea ? ` · ${h.serviceArea}` : ''}</div>
          </div>
          <div className="text-end">
            <div><strong>{h.distanceKm} km</strong> away</div>
            <span className="status status-COMPLETED">Available</span>
          </div>
        </div>
      ))}
    </div>
  );
}
