import { useEffect, useState } from 'react';
import { api } from '../api';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import EventCard from '../components/EventCard';

export const CATEGORIES = ['All', 'Workshop', 'Seminar', 'Sports', 'Cultural', 'Technical', 'Other'];

export default function Events() {
  const { token } = useAuth();
  const navigate = useNavigate();
  const [events, setEvents] = useState([]);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [message, setMessage] = useState({ text: '', type: '' });

  const load = async () => {
    const params = new URLSearchParams();
    if (search) params.set('search', search);
    if (category !== 'All') params.set('category', category);
    try {
      setEvents(await api(`/events?${params}`));
    } catch (err) {
      setMessage({ text: err.message, type: 'error' });
    }
  };

  useEffect(() => {
    load();
  }, [category]);

  const register = async (eventId) => {
    if (!token) return navigate('/login');
    try {
      await api(`/registrations/${eventId}`, { method: 'POST', token });
      setMessage({ text: 'Registered successfully!', type: 'success' });
      load();
    } catch (err) {
      setMessage({ text: err.message, type: 'error' });
    }
  };

  return (
    <>
      <h1>Upcoming Events</h1>

      <form
        className="toolbar"
        onSubmit={(e) => {
          e.preventDefault();
          load();
        }}
      >
        <input
          placeholder="Search events, venues, organizers..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <select value={category} onChange={(e) => setCategory(e.target.value)}>
          {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
        </select>
        <button type="submit">Search</button>
      </form>

      {message.text && <p className={message.type}>{message.text}</p>}

      <div className="grid">
        {events.map((ev) => (
          <EventCard key={ev._id} event={ev}>
            <button
              disabled={ev.availableSeats === 0}
              onClick={() => register(ev._id)}
            >
              {ev.availableSeats === 0 ? 'Sold out' : 'Register'}
            </button>
          </EventCard>
        ))}
        {events.length === 0 && <p>No upcoming events match your search.</p>}
      </div>
    </>
  );
}
