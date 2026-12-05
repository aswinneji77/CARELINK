// Shows the STATUS of the request (not live GPS movement).
const ORDER = ['PENDING', 'NOTIFIED', 'ACCEPTED', 'ON_THE_WAY', 'IN_PROGRESS', 'COMPLETED'];

export default function RequestTracker({ request }) {
  const idx = ORDER.indexOf(request.status);

  // kind 'event' = finished once reached; kind 'state' = shown as "current" while it is happening
  const steps = [
    { label: 'Request Created', state: 'done' },
    { label: 'Family Notified', state: request.familyNotified ? 'done' : 'todo', hint: request.familyNotified ? '' : 'No family member linked' },
    { label: 'Helper Notified', state: idx >= 1 ? 'done' : 'todo' },
    { label: 'Helper Accepted', state: idx >= 2 ? 'done' : 'todo' },
    { label: 'Helper On The Way', state: idx >= 3 ? 'done' : 'todo' },
    { label: 'Assistance In Progress', state: idx > 4 ? 'done' : idx === 4 ? 'current' : 'todo' },
    { label: 'Completed', state: idx === 5 ? 'done' : 'todo' },
  ];
  // The first unfinished step is "next": highlight it unless something is already current
  if (!steps.some((s) => s.state === 'current')) {
    const next = steps.find((s) => s.state === 'todo');
    if (next && idx < 5) next.state = 'current';
  }

  const icon = { done: '✓', current: '●', todo: '○' };
  return (
    <ol className="tracker" aria-label="Request progress">
      {steps.map((s) => (
        <li key={s.label} className={s.state}>
          <span className="dot">{icon[s.state]}</span>
          <span className="lbl">{s.label}{s.hint && <small className="d-block text-muted">{s.hint}</small>}</span>
        </li>
      ))}
    </ol>
  );
}
