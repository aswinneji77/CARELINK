import AvailabilityToggle from '../components/AvailabilityToggle';

export default function Availability() {
  return (
    <>
      <h2>Availability</h2>
      <AvailabilityToggle />
      <div className="notice">Requests are matched using your skills, your service area, how far you are willing to travel, and whether you are available. Update your skills and location in My Profile.</div>
    </>
  );
}
