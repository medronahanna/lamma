import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Megaphone } from 'lucide-react';
import { useAuth } from '../../context/AuthContext.jsx';
import { createActivity } from '../../services/activityService.js';
import { CITIES } from '../../data/categories.js';
import { getCategories } from '../../services/categoryService.js';
import { useSync } from '../../hooks/useSync.js';

const empty = { title: '', description: '', category: 'Running', city: 'Cairo', venue: '', mode: 'offline', link: '', date: '', time: '18:00', duration: 90, capacity: 10, rules: '', requirements: '' };

export default function CreateActivity() {
  const { user, role, becomeOrganizer } = useAuth(); const navigate = useNavigate();
  const CATEGORIES = useSync(getCategories);
  const [f, setF] = useState(empty); const [errors, setErrors] = useState({});
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  if (role === 'admin') return <div className="container pad"><div className="card"><h2>Admins manage activities from the dashboard</h2><p style={{ margin: 0 }}>Use a member account to create activities.</p></div></div>;
  if (role === 'user') return (
    <div className="container pad"><div className="card stack" style={{ maxWidth: 560 }}>
      <Megaphone size={32} /><h2>Become an organizer</h2>
      <p>Organizers create activities and approve join requests. Enabling the tools takes one click.</p>
      <button className="btn btn-accent" style={{ justifySelf: 'start' }} onClick={becomeOrganizer}>Enable organizer tools</button></div></div>);

  const validate = () => {
    const e = {}; const when = new Date(`${f.date}T${f.time}`);
    if (f.title.trim().length < 5) e.title = 'Enter a title with at least 5 characters.';
    if (f.description.trim().length < 20) e.description = 'Describe the activity in at least 20 characters.';
    if (!f.date || Number.isNaN(when.getTime()) || when <= new Date()) e.date = 'Choose a date and time in the future.';
    if (f.mode === 'offline' && !f.venue.trim()) e.venue = 'Enter the venue or meeting point.';
    if (f.mode === 'online' && !/^https?:\/\//.test(f.link)) e.link = 'Enter a link starting with https://';
    if (!(Number(f.duration) >= 15)) e.duration = 'Duration must be at least 15 minutes.';
    if (!(Number(f.capacity) >= 2 && Number(f.capacity) <= 200)) e.capacity = 'Choose between 2 and 200 participants.';
    return e;
  };
  const submit = (ev) => {
    ev.preventDefault(); const e = validate(); setErrors(e); if (Object.keys(e).length) return;
    const [lat, lng] = CITIES[f.city];
    const id = createActivity({ title: f.title.trim(), description: f.description.trim(), category: f.category, city: f.city, venue: f.mode === 'online' ? 'Online' : f.venue.trim(),
      mode: f.mode, link: f.mode === 'online' ? f.link.trim() : '', lat, lng, startsAt: new Date(`${f.date}T${f.time}`).toISOString(), duration: Number(f.duration), capacity: Number(f.capacity),
      rules: f.rules.split('\n').map((r) => r.trim()).filter(Boolean), requirements: f.requirements.trim() }, user.id);
    navigate(`/activities/${id}`);
  };
  const Err = ({ k }) => (errors[k] ? <span className="err" role="alert">{errors[k]}</span> : null);

  return (
    <div className="container pad"><form className="card stack" onSubmit={submit} noValidate style={{ maxWidth: 760 }}>
      <h1 style={{ fontSize: '2.2rem', margin: 0 }}>Create an activity</h1>
      <label className="field">Title<input value={f.title} onChange={set('title')} /><Err k="title" /></label>
      <label className="field">Description<textarea rows={4} value={f.description} onChange={set('description')} /><Err k="description" /></label>
      <div className="form-grid">
        <label className="field">Category<select value={f.category} onChange={set('category')}>{CATEGORIES.map((c) => <option key={c.name}>{c.name}</option>)}</select></label>
        <label className="field">City<select value={f.city} onChange={set('city')}>{Object.keys(CITIES).map((c) => <option key={c}>{c}</option>)}</select></label>
        <label className="field">Format<select value={f.mode} onChange={set('mode')}><option value="offline">In person</option><option value="online">Online</option></select></label>
        {f.mode === 'offline' ? <label className="field">Venue<input value={f.venue} onChange={set('venue')} /><Err k="venue" /></label>
          : <label className="field">Meeting link<input value={f.link} onChange={set('link')} placeholder="https://" /><Err k="link" /></label>}
        <label className="field">Date<input type="date" value={f.date} min={new Date().toISOString().slice(0, 10)} onChange={set('date')} /><Err k="date" /></label>
        <label className="field">Start time<input type="time" value={f.time} onChange={set('time')} /></label>
        <label className="field">Duration (min)<input type="number" value={f.duration} onChange={set('duration')} /><Err k="duration" /></label>
        <label className="field">Max participants<input type="number" value={f.capacity} onChange={set('capacity')} /><Err k="capacity" /></label>
      </div>
      <label className="field">Rules (one per line)<textarea rows={3} value={f.rules} onChange={set('rules')} /></label>
      <label className="field">Requirements (optional)<input value={f.requirements} onChange={set('requirements')} /></label>
      <button className="btn btn-primary" style={{ justifySelf: 'start' }}>Publish activity</button></form></div>
  );
}
