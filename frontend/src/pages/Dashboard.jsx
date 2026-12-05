import { useEffect, useState } from 'react';
import { api } from '../api';
import { useAuth } from '../context/AuthContext';
import EventCard from '../components/EventCard';

export default function Dashboard() {
  const { token } = useAuth();
  const [events, setEvents] = useState([]);
  const [message, setMessage] = useState({ text: '', type: '' });

  const load = async () => {
    try {
      setEvents(await api('/registrations/mine', { token }));
    } catch (err) {
      setMessage({ text: err.message, type: 'error' });
    }
  };

  useEffect(() => {
    load();
  }, []);

  const cancel = async (id) => {
    try {
      await api(`/registrations/${id}`, { method: 'DELETE', token });
      setMessage({ text: 'Registration cancelled', type: 'success' });
      load();
    } catch (err) {
      setMessage({ text: err.message, type: 'error' });
    }
  };

  return (
    <>
      <h1>My Registered Events</h1>
      {message.text && <p className={message.type}>{message.text}</p>}
      <div className="grid">
        {events.map((ev) => (
          <EventCard key={ev._id} event={ev}>
            <button className="danger" onClick={() => cancel(ev._id)}>Cancel registration</button>
          </EventCard>
        ))}
        {events.length === 0 && <p>You haven't registered for any events yet.</p>}
      </div>
    </>
  );
}
