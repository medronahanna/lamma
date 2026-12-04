import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Ban, CheckCircle2, Clock, Search, ShieldCheck, ShieldOff, TimerOff } from 'lucide-react';
import { useAuth } from '../../context/AuthContext.jsx';
import { useSync } from '../../hooks/useSync.js';
import { clearTimeoutFor, getUsers, isTimedOut, setBanned, setOrganizer, timeoutUser } from '../../services/userService.js';
import Avatar from '../../components/common/Avatar.jsx';

const PRESETS = [['1 hour', 3600e3], ['24 hours', 86400e3], ['7 days', 7 * 86400e3], ['custom', 0]];
const UNIT = { minutes: 60e3, hours: 3600e3, days: 86400e3 };
const when = (iso) => new Date(iso).toLocaleString('en-GB', { dateStyle: 'medium', timeStyle: 'short' });

export default function AdminUsers() {
  const { user: me } = useAuth(); const users = useSync(getUsers);
  const [q, setQ] = useState(''); const [filter, setFilter] = useState('all'); const [msg, setMsg] = useState('');
  const [panel, setPanel] = useState(null); // { id, kind: 'timeout' | 'ban' }
  const [preset, setPreset] = useState(PRESETS[0][1]); const [amount, setAmount] = useState(2); const [unit, setUnit] = useState('hours'); const [reason, setReason] = useState('');
  const target = users.find((u) => u.id === panel?.id);
  const rows = users.filter((u) => !q || `${u.name} ${u.username} ${u.email} ${u.city}`.toLowerCase().includes(q.toLowerCase()))
    .filter((u) => filter === 'all' || (filter === 'banned' ? u.blocked : filter === 'timeout' ? isTimedOut(u) : filter === 'organizers' ? u.canOrganize && u.role !== 'admin' : u.role === filter));

  const open = (id, kind) => { setPanel({ id, kind }); setReason(''); setMsg(''); };
  const run = (fn, ok) => { try { fn(); setMsg(ok); setPanel(null); } catch (e) { setMsg(e.message); } };
  const applyTimeout = (e) => { e.preventDefault(); const ms = preset || Number(amount) * UNIT[unit]; run(() => timeoutUser(target.id, ms, reason), `${target.name} is on timeout until ${when(new Date(Date.now() + ms))}.`); };
  const applyBan = (e) => { e.preventDefault(); run(() => setBanned(target.id, true, reason), `${target.name} was banned.`); };

  return (
    <div className="container stack pad"><h1 style={{ fontSize: '2.4rem', margin: 0 }}>Users</h1>
      <div className="card row">
        <label className="field" style={{ flex: 1, minWidth: 220 }}>Search<span className="row" style={{ position: 'relative', flexWrap: 'nowrap' }}><Search size={16} style={{ position: 'absolute', left: 10 }} /><input style={{ paddingLeft: 32 }} value={q} onChange={(e) => setQ(e.target.value)} placeholder="Name, email, city…" /></span></label>
        <label className="field">Show<select value={filter} onChange={(e) => setFilter(e.target.value)}><option value="all">Everyone ({users.length})</option><option value="user">Members</option><option value="organizers">Organizers</option><option value="timeout">On timeout</option><option value="banned">Banned</option><option value="admin">Admins</option></select></label></div>
      {msg && <p role="status" className="err" style={{ margin: 0 }}>{msg}</p>}

      {target && <form className="card stack" onSubmit={panel.kind === 'ban' ? applyBan : applyTimeout} aria-label={`${panel.kind} ${target.name}`}>
        <h2>{panel.kind === 'ban' ? `Ban ${target.name}` : `Timeout ${target.name}`}</h2>
        {panel.kind === 'ban' ? <p style={{ margin: 0 }}>A banned user is logged out immediately and cannot sign in until you unban them.</p> : <>
          <div className="row" role="radiogroup" aria-label="Timeout duration">{PRESETS.map(([l, ms]) => <button type="button" key={l} role="radio" aria-checked={preset === ms} className="chip" aria-pressed={preset === ms} onClick={() => setPreset(ms)} style={{ textTransform: 'capitalize' }}>{l}</button>)}</div>
          {preset === 0 && <div className="row"><label className="field">Duration<input type="number" min="1" value={amount} onChange={(e) => setAmount(e.target.value)} style={{ width: 110 }} /></label>
            <label className="field">Unit<select value={unit} onChange={(e) => setUnit(e.target.value)}>{Object.keys(UNIT).map((x) => <option key={x}>{x}</option>)}</select></label></div>}
          <p style={{ margin: 0 }}>The user is logged out and locked out until the timeout ends.</p></>}
        <label className="field">Reason (shown to the user when they try to sign in)<input value={reason} onChange={(e) => setReason(e.target.value)} maxLength={140} /></label>
        <div className="row"><button className="btn btn-dark">{panel.kind === 'ban' ? <><Ban size={16} /> Confirm ban</> : <><Clock size={16} /> Apply timeout</>}</button><button type="button" className="btn btn-ghost" onClick={() => setPanel(null)}>Cancel</button></div></form>}

      <div className="card" style={{ overflowX: 'auto' }}><table><caption className="sr">All registered users</caption>
        <thead><tr><th>Member</th><th>Role</th><th>City</th><th>Points</th><th>Status</th><th>Actions</th></tr></thead>
        <tbody>{rows.map((u) => { const self = u.id === me.id; const admin = u.role === 'admin'; const to = isTimedOut(u); return (
          <tr key={u.id}><td><Link to={`/profile/${u.id}`} className="row" style={{ textDecoration: 'none', flexWrap: 'nowrap' }}><Avatar name={u.name} size={34} /><span>{u.name}{self && ' (you)'}<br /><small>{u.email}</small></span></Link></td>
            <td>{admin ? 'Admin' : u.canOrganize ? 'Member & Organizer' : 'Member'}</td><td>{u.city}</td><td>{u.points}</td>
            <td>{u.blocked ? <span className="chip chip-accent">Banned</span> : to ? <span className="chip chip-accent">Timeout until {when(u.timeoutUntil)}</span> : <span className="chip">Active</span>}</td>
            <td><span className="row">
              {!admin && !self && !u.blocked && (to ? <button className="btn btn-ghost btn-sm" onClick={() => run(() => clearTimeoutFor(u.id), `Timeout removed for ${u.name}.`)}><TimerOff size={14} /> End timeout</button> : <button className="btn btn-ghost btn-sm" onClick={() => open(u.id, 'timeout')}><Clock size={14} /> Timeout</button>)}
              {!admin && !self && (u.blocked ? <button className="btn btn-ghost btn-sm" onClick={() => run(() => setBanned(u.id, false), `${u.name} was unbanned.`)}><CheckCircle2 size={14} /> Unban</button> : <button className="btn btn-ghost btn-sm" onClick={() => open(u.id, 'ban')}><Ban size={14} /> Ban</button>)}
              {!admin && <button className="btn btn-ghost btn-sm" onClick={() => setOrganizer(u.id, !u.canOrganize)}>{u.canOrganize ? <><ShieldOff size={14} /> Revoke organizer</> : <><ShieldCheck size={14} /> Make organizer</>}</button>}</span></td></tr>); })}</tbody></table>
        {rows.length === 0 && <p style={{ margin: 12 }}>No users match.</p>}</div></div>
  );
}
