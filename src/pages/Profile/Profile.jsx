import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { Flag, Megaphone, Zap, Hammer, Compass, Flame, Lock, MessageSquare, UserCheck, UserPlus } from 'lucide-react';
import { useAuth } from '../../context/AuthContext.jsx';
import { useSync } from '../../hooks/useSync.js';
import { getUsers, rankedUsers, updateUser } from '../../services/userService.js';
import { getActivities, avgRating } from '../../services/activityService.js';
import { achievementsFor } from '../../utils/achievements.js';
import { CITIES } from '../../data/categories.js';
import { getInterestNames } from '../../services/categoryService.js';
import { cancelFriendRequest, friendStatus, getFriendRequests, removeFriend, respondFriendRequest, sendFriendRequest } from '../../services/friendService.js';
import { ensureDm } from '../../services/chatService.js';
import { addReport } from '../../services/reportService.js';
import Avatar from '../../components/common/Avatar.jsx';
import { fmtDay } from '../../utils/format.js';

const ICONS = { Flag, Megaphone, Zap, Hammer, Compass, Flame };
export default function Profile() {
  const { id } = useParams(); const { user: me } = useAuth();
  const navigate = useNavigate(); const INTERESTS = useSync(getInterestNames);
  const users = useSync(getUsers); const acts = useSync(getActivities); const ranks = useSync(() => rankedUsers('all'));
  const reqs = useSync(getFriendRequests); const [note, setNote] = useState(''); const [reporting, setReporting] = useState(null);
  const u = users.find((x) => x.id === (id ?? me?.id)); const [edit, setEdit] = useState(null);
  if (!u) return <div className="container pad"><div className="card"><h2>Profile not found</h2></div></div>;
  const own = me?.id === u.id; const rank = ranks.findIndex((x) => x.id === u.id) + 1;
  const ach = achievementsFor(u); const next = ach.filter((a) => !a.unlocked).sort((a, b) => b.value / b.target - a.value / a.target)[0];
  const created = acts.filter((a) => a.organizerId === u.id); const joined = acts.filter((a) => a.participants.includes(u.id));
  const reviews = created.flatMap((a) => a.reviews); const orgAvg = reviews.length ? reviews.reduce((s, r) => s + r.organizerRating, 0) / reviews.length : null;
  const friends = users.filter((x) => (u.friends ?? []).includes(x.id));
  const List = ({ title, items }) => (<section className="card stack"><h2>{title} ({items.length})</h2>{items.length === 0 && <small>Nothing yet.</small>}
    {items.map((a) => <Link key={a.id} to={`/activities/${a.id}`} className="row between" style={{ textDecoration: 'none' }}><span>{a.title}</span><span className="chip">{a.status === 'completed' ? `Done · ${fmtDay(a.startsAt)}` : a.status === 'cancelled' ? 'Cancelled' : fmtDay(a.startsAt)}</span></Link>)}</section>);
  const save = (e) => { e.preventDefault(); if (!edit.interests.length) return setNote('Pick at least one interest.'); updateUser(u.id, { ...edit, name: edit.name.trim() }); setEdit(null); setNote('Profile saved.'); };
  const fs = me && !own ? friendStatus(me.id, u.id) : 'none'; const incoming = fs === 'received' ? reqs.find((r) => r.from === u.id && r.to === me?.id) : null;
  const act = (fn, ok) => { try { fn(); setNote(ok); } catch (e) { setNote(e.message); } };
  const sendReport = (e) => { e.preventDefault(); try { addReport({ type: 'user', targetId: u.id, reason: reporting, by: me.id }); setReporting(null); setNote('Thanks – an administrator will review your report.'); } catch (x) { setNote(x.message); } };
  const byCat = Object.entries(joined.concat(created).reduce((m, a) => ({ ...m, [a.category]: (m[a.category] ?? 0) + 1 }), {})).map(([name, Activities]) => ({ name, Activities }));

  return (
    <div className="container stack pad">
      <section className="card row between"><div className="row"><Avatar name={u.name} size={84} />
        <div><h1 style={{ fontSize: '2.2rem', margin: 0 }}>{u.name}</h1><small>@{u.username} · {u.city}</small><p style={{ margin: '6px 0 0' }}>{u.bio}</p>
          <div className="row" style={{ marginTop: 8 }}>{u.interests.map((i) => <span key={i} className="chip">{i}</span>)}</div></div></div>
        <span className="row">
          {own && <button className="btn btn-ghost" onClick={() => setEdit({ name: u.name, bio: u.bio, city: u.city, interests: u.interests })}>Edit profile</button>}
          {me && !own && me.role !== 'admin' && u.role !== 'admin' && <>
            {fs === 'none' && <button className="btn btn-primary" onClick={() => act(() => sendFriendRequest(me.id, u.id), 'Friend request sent.')}><UserPlus size={16} /> Add friend</button>}
            {fs === 'received' && incoming && <button className="btn btn-accent" onClick={() => act(() => respondFriendRequest(incoming.id, true), 'You are now friends.')}><UserCheck size={16} /> Accept request</button>}
            {fs === 'sent' && <button className="btn btn-ghost" onClick={() => act(() => cancelFriendRequest(me.id, u.id), 'Request cancelled.')}>Request sent · Cancel</button>}
            {fs === 'friends' && <><span className="chip chip-accent">Friends</span><button className="btn btn-primary" onClick={() => navigate(`/messages?c=${ensureDm(me.id, u.id)}`)}><MessageSquare size={16} /> Message</button>
              <button className="btn btn-ghost btn-sm" onClick={() => window.confirm(`Remove ${u.name} from your friends?`) && act(() => removeFriend(me.id, u.id), 'Friend removed.')}>Remove</button></>}</>}
          {me && !own && <button className="btn btn-ghost btn-sm" onClick={() => setReporting('')}><Flag size={14} /> Report</button>}</span></section>
      {note && <p role="status" className="err" style={{ margin: 0 }}>{note}</p>}
      {reporting !== null && <form className="card stack" onSubmit={sendReport}><label className="field">What is the problem with this profile?<textarea rows={2} required value={reporting} onChange={(e) => setReporting(e.target.value)} /></label><div className="row"><button className="btn btn-primary btn-sm">Send report</button><button type="button" className="btn btn-ghost btn-sm" onClick={() => setReporting(null)}>Cancel</button></div></form>}
      {edit && <form className="card stack" onSubmit={save}><h2>Edit profile</h2>
        <div className="form-grid"><label className="field">Name<input required value={edit.name} onChange={(e) => setEdit({ ...edit, name: e.target.value })} /></label>
          <label className="field">City<select value={edit.city} onChange={(e) => setEdit({ ...edit, city: e.target.value })}>{Object.keys(CITIES).map((c) => <option key={c}>{c}</option>)}</select></label></div>
        <label className="field">Bio<textarea rows={3} value={edit.bio} onChange={(e) => setEdit({ ...edit, bio: e.target.value })} /></label>
        <div className="row">{INTERESTS.map((i) => <button type="button" key={i} className="chip" aria-pressed={edit.interests.includes(i)} onClick={() => setEdit({ ...edit, interests: edit.interests.includes(i) ? edit.interests.filter((x) => x !== i) : [...edit.interests, i] })}>{i}</button>)}</div>
        <div className="row"><button className="btn btn-primary">Save</button><button type="button" className="btn btn-ghost" onClick={() => setEdit(null)}>Cancel</button></div></form>}
      <section className="grid-3" style={{ gridTemplateColumns: 'repeat(auto-fit,minmax(150px,1fr))' }}>
        {[['Rank', rank ? `#${rank}` : '–'], ['Points', u.points], ['Streak', `${u.streak} 🔥`], ['Joined', u.joined], ['Created', u.created], ['Organizer rating', orgAvg ? orgAvg.toFixed(1) : '–']].map(([k, v]) => <div key={k} className="card"><small>{k}</small><h2 style={{ margin: 0 }}>{v}</h2></div>)}</section>
      <section className="card stack"><h2>Achievements</h2>
        <div className="grid-3" style={{ gridTemplateColumns: 'repeat(auto-fit,minmax(260px,1fr))' }}>{ach.map((a) => { const Ic = a.unlocked ? ICONS[a.icon] : Lock; return (
          <div key={a.id} className={`ach ${a.unlocked ? '' : 'off'}`}><span className="ic"><Ic size={22} /></span><div><strong>{a.name}</strong><br /><small>{a.desc}</small></div></div>); })}</div>
        {next && <div><small>Next: {next.name} – {Math.min(next.value, next.target)}/{next.target}</small><div className="bar" role="progressbar" aria-valuenow={next.value} aria-valuemax={next.target}><i style={{ width: `${Math.min(100, (next.value / next.target) * 100)}%` }} /></div></div>}</section>
      <div className="grid-3" style={{ gridTemplateColumns: 'repeat(auto-fit,minmax(320px,1fr))' }}><List title="Created activities" items={created} /><List title="Joined activities" items={joined} /></div>
      {byCat.length > 0 && <section className="card stack" aria-labelledby="pc"><h2 id="pc">Activities by category</h2>
        <div className="chart" role="img" aria-label={`Activities by category: ${byCat.map((c) => `${c.name} ${c.Activities}`).join(', ')}`}><ResponsiveContainer width="100%" height={220}>
          <BarChart data={byCat}><CartesianGrid vertical={false} stroke="#252B2A" strokeOpacity={0.12} /><XAxis dataKey="name" stroke="#252B2A" interval={0} fontSize={12} /><YAxis allowDecimals={false} stroke="#252B2A" /><Tooltip /><Bar dataKey="Activities" fill="#176B5B" radius={[6, 6, 0, 0]} /></BarChart></ResponsiveContainer></div></section>}
      <section className="card stack"><h2>Friends ({friends.length})</h2>{friends.length === 0 && <small>No friends yet.</small>}<div className="row">{friends.map((f) => <Link key={f.id} to={`/profile/${f.id}`} className="chip" style={{ textDecoration: 'none' }}>{f.name}</Link>)}</div>{own && <Link to="/friends" className="btn btn-ghost btn-sm" style={{ justifySelf: 'start' }}>Manage friends</Link>}</section>
    </div>
  );
}
