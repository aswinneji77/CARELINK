const FUTURE = ['One-touch SOS', 'Live GPS tracking', 'Mobile application', 'SMS / WhatsApp notifications', 'Emergency service integration', 'Automatic emergency calling', 'Ambulance / police / fire integration', 'Voice-based assistance', 'Advanced AI', 'Wider professional network', 'Sponsor / community assistance fund', 'Ratings and reviews', 'Volunteer identity / background verification'];

export default function About() {
  return (
    <div className="container mt-4" style={{ maxWidth: 860 }}>
      <h1>About CARELINK</h1>
      <p className="fs-5">CARELINK is a web platform that makes it easier, faster and more organised for elderly people to get help with unexpected problems.</p>

      <div className="panel">
        <h3>What the AI does, and what it does not</h3>
        <p><strong>AI identifies WHAT help is needed.</strong> It reads the problem description and picks a category such as Vehicle Breakdown or Plumbing Problem. It does not give medical diagnosis.</p>
        <p className="mb-0"><strong>Location matching identifies WHO can help.</strong> Available volunteers and verified providers are picked by service, availability, service area and distance.</p>
      </div>

      <div className="panel">
        <h3>What this version does not do</h3>
        <ul className="mb-0">
          <li>It is not an official emergency response service.</li>
          <li>Location is used only for matching and showing approximate distance. There is no live GPS tracking.</li>
          <li>There is no one-touch SOS, automatic ambulance dispatch, or police / fire integration.</li>
          <li>Payments are recorded in a simple mock flow, not through a real payment gateway.</li>
        </ul>
      </div>

      <div className="panel">
        <h3>Future scope</h3>
        <div className="row">{FUTURE.map((f) => <div className="col-md-6" key={f}>• {f}</div>)}</div>
      </div>
    </div>
  );
}
