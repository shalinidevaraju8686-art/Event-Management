import { useEffect, useState } from 'react';
import { api } from '../api';
import { useAuth } from '../context/AuthContext';
import { CATEGORIES } from './Events';

const emptyForm = {
  name: '', description: '', category: 'Workshop', dateTime: '',
  venue: '', organizer: '', totalSeats: 50,
};

// Convert a stored date to the value format expected by <input type="datetime-local">
const toLocalInput = (date) => {
  const d = new Date(date);
  d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
  return d.toISOString().slice(0, 16);
};

export default function AdminPanel() {
  const { token } = useAuth();
  const [events, setEvents] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [message, setMessage] = useState({ text: '', type: '' });

  const load = async () => {
    try {
      setEvents(await api('/events/admin/all', { token }));
    } catch (err) {
      setMessage({ text: err.message, type: 'error' });
    }
  };

  useEffect(() => {
    load();
  }, []);

  const resetForm = () => {
    setForm(emptyForm);
    setEditingId(null);
  };

  const submit = async (e) => {
    e.preventDefault();
    const payload = {
      ...form,
      dateTime: new Date(form.dateTime).toISOString(),
      totalSeats: Number(form.totalSeats),
    };
    try {
      if (editingId) {
        await api(`/events/${editingId}`, { method: 'PUT', body: payload, token });
        setMessage({ text: 'Event updated', type: 'success' });
      } else {
        await api('/events', { method: 'POST', body: payload, token });
        setMessage({ text: 'Event created', type: 'success' });
      }
      resetForm();
      load();
    } catch (err) {
      setMessage({ text: err.message, type: 'error' });
    }
  };

  const edit = (ev) => {
    setEditingId(ev._id);
    setForm({
      name: ev.name,
      description: ev.description,
      category: ev.category,
      dateTime: toLocalInput(ev.dateTime),
      venue: ev.venue,
      organizer: ev.organizer,
      totalSeats: ev.totalSeats,
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const remove = async (id) => {
    if (!window.confirm('Delete this event?')) return;
    try {
      await api(`/events/${id}`, { method: 'DELETE', token });
      setMessage({ text: 'Event deleted', type: 'success' });
      load();
    } catch (err) {
      setMessage({ text: err.message, type: 'error' });
    }
  };

  const set = (field) => (e) => setForm({ ...form, [field]: e.target.value });

  return (
    <>
      <h1>Admin Panel</h1>
      {message.text && <p className={message.type}>{message.text}</p>}

      <form className="card admin-form" onSubmit={submit}>
        <h2>{editingId ? 'Edit event' : 'Create event'}</h2>
        <input placeholder="Event name" required value={form.name} onChange={set('name')} />
        <textarea placeholder="Description" required value={form.description} onChange={set('description')} />
        <select value={form.category} onChange={set('category')}>
          {CATEGORIES.filter((c) => c !== 'All').map((c) => <option key={c}>{c}</option>)}
        </select>
        <input type="datetime-local" required value={form.dateTime} onChange={set('dateTime')} />
        <input placeholder="Venue" required value={form.venue} onChange={set('venue')} />
        <input placeholder="Organizer name" required value={form.organizer} onChange={set('organizer')} />
        <input type="number" min="1" placeholder="Total seats" required value={form.totalSeats} onChange={set('totalSeats')} />
        <div className="row">
          <button type="submit">{editingId ? 'Save changes' : 'Create event'}</button>
          {editingId && <button type="button" className="ghost" onClick={resetForm}>Cancel</button>}
        </div>
      </form>

      <h2>All events</h2>
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Name</th><th>Date</th><th>Category</th>
              <th>Registered</th><th>Seats</th><th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {events.map((ev) => (
              <tr key={ev._id}>
                <td>{ev.name}</td>
                <td>{new Date(ev.dateTime).toLocaleString()}</td>
                <td>{ev.category}</td>
                <td>{ev.registeredCount}</td>
                <td>{ev.totalSeats}</td>
                <td className="actions">
                  <button onClick={() => edit(ev)}>Edit</button>
                  <button className="danger" onClick={() => remove(ev._id)}>Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
