export default function EventCard({ event, children }) {
  const full = event.availableSeats === 0;

  return (
    <div className="card event-card">
      <span className="tag">{event.category}</span>
      <h3>{event.name}</h3>
      <p className="muted">{event.description}</p>
      <ul className="details">
        <li><strong>Date & time:</strong> {new Date(event.dateTime).toLocaleString()}</li>
        <li><strong>Venue:</strong> {event.venue}</li>
        <li><strong>Organizer:</strong> {event.organizer}</li>
        <li><strong>Registered:</strong> {event.registeredCount}</li>
        <li className={full ? 'full' : 'available'}>
          <strong>Available seats:</strong> {full ? 'Full' : `${event.availableSeats} / ${event.totalSeats}`}
        </li>
      </ul>
      {children}
    </div>
  );
}
