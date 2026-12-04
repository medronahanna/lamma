import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, Trash2, XCircle } from 'lucide-react';
import { useSync } from '../../hooks/useSync.js';
import { cancelActivity, deleteActivity, getActivities } from '../../services/activityService.js';
import { getUsers } from '../../services/userService.js';
import { fmtDate } from '../../utils/format.js';

export default function AdminActivities() {
  const acts = useSync(getActivities); const users = useSync(getUsers);
  const [q, setQ] = useState(''); const [status, setStatus] = useState('all');
  const rows = acts.filter((a) => (status === 'all' || a.status === status) && (!q || `${a.title} ${a.city} ${a.category}`.toLowerCase().includes(q.toLowerCase())))
    .sort((a, b) => new Date(b.startsAt) - new Date(a.startsAt));
  return (
    <div className="container stack pad"><h1 style={{ fontSize: '2.4rem', margin: 0 }}>Activities</h1>
      <div className="card row">
        <label className="field" style={{ flex: 1, minWidth: 220 }}>Search<span className="row" style={{ position: 'relative', flexWrap: 'nowrap' }}><Search size={16} style={{ position: 'absolute', left: 10 }} /><input style={{ paddingLeft: 32 }} value={q} onChange={(e) => setQ(e.target.value)} placeholder="Title, city, category…" /></span></label>
        <label className="field">Status<select value={status} onChange={(e) => setStatus(e.target.value)}><option value="all">All</option><option value="upcoming">Upcoming</option><option value="completed">Completed</option><option value="cancelled">Cancelled</option></select></label></div>
      <div className="card" style={{ overflowX: 'auto' }}><table><caption className="sr">All activities</caption>
        <thead><tr><th>Activity</th><th>Organizer</th><th>When</th><th>Joined</th><th>Status</th><th>Actions</th></tr></thead>
        <tbody>{rows.map((a) => (
          <tr key={a.id}><td><Link to={`/activities/${a.id}`}><strong>{a.title}</strong></Link><br /><small>{a.category} · {a.mode === 'online' ? 'Online' : a.city}</small></td>
            <td>{users.find((u) => u.id === a.organizerId)?.name ?? '–'}</td><td>{fmtDate(a.startsAt)}</td><td>{a.participants.length}/{a.capacity}</td>
            <td><span className={`chip ${a.status === 'upcoming' ? '' : 'chip-accent'}`} style={{ textTransform: 'capitalize' }}>{a.status}</span></td>
            <td><span className="row">{a.status === 'upcoming' && <button className="btn btn-ghost btn-sm" onClick={() => window.confirm('Cancel this activity for everyone?') && cancelActivity(a.id)}><XCircle size={14} /> Cancel</button>}
              <button className="btn btn-ghost btn-sm" onClick={() => window.confirm('Delete this activity and its group chat permanently?') && deleteActivity(a.id)}><Trash2 size={14} /> Delete</button></span></td></tr>))}</tbody></table>
        {rows.length === 0 && <p style={{ margin: 12 }}>No activities match.</p>}</div></div>
  );
}
