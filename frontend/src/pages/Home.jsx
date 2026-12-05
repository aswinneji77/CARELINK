import { Link } from 'react-router-dom';

const STEPS = [
  ['Describe the problem', 'The elderly person, or a family member on their behalf, writes what went wrong in plain words.'],
  ['AI finds what help is needed', 'The system works out the type of help, for example Vehicle Breakdown, and suggests the right services.'],
  ['Location finds who can help', 'Available volunteers and verified professionals nearby are matched by service, availability and distance.'],
  ['Track until it is done', 'Family can follow every status. Professional services are paid only after the work is finished.'],
];

export default function Home() {
  return (
    <>
      <section className="hero">
        <div className="container">
          <div className="row align-items-center">
            <div className="col-lg-8">
              <h1>When something goes wrong, help should be one request away.</h1>
              <p className="tag mb-4">The Right Help. At the Right Time.</p>
              <p className="fs-5">CARELINK connects elderly people and their families with nearby volunteers and trusted professionals, so everyday problems like a broken-down car or a leaking pipe get sorted quickly.</p>
              <div className="d-flex flex-wrap gap-3 mt-4">
                <Link to="/register" className="btn btn-lg btn-teal">Create an account</Link>
                <Link to="/login" className="btn btn-lg btn-outline-light">Login</Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className="container mt-4">
        <div className="notice notice-danger">
          <strong>Important:</strong> CARELINK is an assistance coordination platform, not an official emergency service.
          In a medical or life-threatening emergency, call <strong>112</strong> (or <strong>108</strong> for an ambulance in India) first.
        </div>

        <h2 className="mt-5 mb-3">How it works</h2>
        <div className="row g-3">
          {STEPS.map(([title, text], i) => (
            <div className="col-md-6 col-lg-3" key={title}>
              <div className="step-card">
                <div className="n">{i + 1}</div>
                <h5>{title}</h5>
                <p className="mb-0">{text}</p>
              </div>
            </div>
          ))}
        </div>

        <h2 className="mt-5 mb-3">Help first, pay after service</h2>
        <div className="panel">
          <p className="mb-2">Nobody is stopped from asking for help because of money. Volunteers help for free. If a professional is needed, they confirm an estimated cost first, and payment is made only after the service is completed, by the elderly person, a family member, or a sponsor.</p>
          <p className="mb-0"><strong>A volunteer never has to pay a professional provider.</strong></p>
        </div>

        <h2 className="mt-5 mb-3">Who uses CARELINK</h2>
        <div className="row g-3">
          {[['Elderly users', 'Ask for help in a few taps and follow its progress.'],
            ['Family members', 'Create requests on behalf of a parent and stay informed.'],
            ['Volunteers', 'Offer basic human help to people nearby.'],
            ['Service providers', 'Receive verified requests that match your service.']].map(([t, d]) => (
            <div className="col-md-6 col-lg-3" key={t}><div className="step-card"><h5>{t}</h5><p className="mb-0">{d}</p></div></div>
          ))}
        </div>
      </div>
    </>
  );
}
