import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { CalendarDays, Clock, Flag, Link2, MapPin, MessageSquare, Share2, Star, Video } from 'lucide-react';
import { useAuth } from '../../context/AuthContext.jsx';
import { useSync } from '../../hooks/useSync.js';
import * as svc from '../../services/activityService.js';
import { getUsers } from '../../services/userService.js';
import { addReport } from '../../services/reportService.js';
import CategoryIcon from '../../components/common/CategoryIcon.jsx';
import Avatar from '../../components/common/Avatar.jsx';
import { fmtDate, fmtDay } from '../../utils/format.js';

export default function ActivityDetails() {
  const { id } = useParams(); const { user } = useAuth(); const navigate = useNavigate();
  const a = useSync(svc.getActivities).find((x) => x.id === id); const users = useSync(getUsers);
  const [msg, setMsg] = useState(''); const [reporting, setReporting] = useState(null); const [rev, setRev] = useState({ activityRating: 5, organizerRating: 5, text: '' });
  if (!a) return <div className="container pad"><div className="card"><h2>Activity not found</h2><Link to="/discover" className="btn btn-primary">Back to discover</Link></div></div>;

  const who = (uid) => users.find((u) => u.id === uid); const org = who(a.organizerId);
  const status = svc.userStatus(a, user?.id); const isOrg = status === 'organizer'; const left = svc.spotsLeft(a); const rating = svc.avgRating(a);
  const run = (fn, ok) => { try { const r = fn(); setMsg(ok ?? (typeof r === 'string' ? r : '')); } catch (e) { setMsg(e.message); } };
  const share = async () => { try { await navigator.clipboard.writeText(`${window.location.origin}/activities/${a.id}`); setMsg('Link copied to clipboard.'); } catch { setMsg('Could not copy. Copy the address bar instead.'); } };
  const join = () => { if (!user) return navigate('/login', { state: { from: { pathname: `/activities/${a.id}` } } }); run(() => (svc.requestJoin(a.id, user.id) === 'waitlisted' ? 'The activity is full – you are on the waiting list.' : 'Request sent. The organizer will review it.')); };
  const canJoin = user?.role !== 'admin';
  const report = (e) => { e.preventDefault(); try { addReport({ type: 'activity', targetId: a.id, reason: reporting, by: user.id }); setReporting(null); setMsg('Thanks – an administrator will review your report.'); } catch (x) { setMsg(x.message); } };

  return (
    <div className="container stack pad">
      <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
        <div className="cover" style={{ height: 200 }}><CategoryIcon name={a.category} size={72} /></div>
        <div style={{ padding: 24 }} className="stack">
          <div className="row"><span className="chip">{a.category}</span><span className="chip chip-accent">{a.mode === 'online' ? 'Online' : 'In person'}</span>
            {a.status !== 'upcoming' && <span className="chip chip-accent" style={{ textTransform: 'capitalize' }}>{a.status}</span>}</div>
          <h1 style={{ fontSize: '2.4rem', margin: 0 }}>{a.title}</h1>
          <div className="row" style={{ color: 'var(--muted)' }}>
            <span className="meta"><CalendarDays size={16} /> {fmtDate(a.startsAt)}</span><span className="meta"><Clock size={16} /> {a.duration} min</span>
            <span className="meta">{a.mode === 'online' ? <Video size={16} /> : <MapPin size={16} />} {a.mode === 'online' ? 'Online' : `${a.venue}, ${a.city}`}</span>
            {rating && <span className="meta"><Star size={16} /> {rating.toFixed(1)} ({a.reviews.length})</span>}</div>
          <div className="row">
            {status === 'none' && canJoin && a.status === 'upcoming' && <button className="btn btn-primary" onClick={join}>{left > 0 ? 'Request to join' : 'Join waiting list'}</button>}
            {status === 'guest' && a.status === 'upcoming' && <button className="btn btn-primary" onClick={join}>Log in to join</button>}
            {['requested', 'waitlisted', 'participant'].includes(status) && a.status === 'upcoming' && <button className="btn btn-ghost" onClick={() => window.confirm('Cancel your spot?') && run(() => svc.leave(a.id, user.id), status === 'requested' ? 'Request cancelled.' : 'You left this activity.')}>{status === 'requested' ? 'Cancel request' : status === 'waitlisted' ? 'Leave waiting list' : 'Cancel participation'}</button>}
            {status === 'requested' && <span className="chip">Request pending</span>}{status === 'waitlisted' && <span className="chip">On waiting list</span>}{status === 'participant' && <span className="chip chip-accent">You’re in</span>}
            {(status === 'participant' || isOrg) && <Link className="btn btn-ghost" to={`/messages?c=c-${a.id}`}><MessageSquare size={16} /> Group chat</Link>}
            <button className="btn btn-ghost" onClick={share}><Share2 size={16} /> Share</button>
            {user && !isOrg && <button className="btn btn-ghost" onClick={() => setReporting('')}><Flag size={16} /> Report</button>}
          </div>
          {msg && <p role="status" className="err" style={{ margin: 0 }}>{msg}</p>}
          {reporting !== null && <form className="stack" onSubmit={report}><label className="field">What is wrong with this activity?<textarea rows={2} value={reporting} onChange={(e) => setReporting(e.target.value)} required /></label><div className="row"><button className="btn btn-primary btn-sm">Send report</button><button type="button" className="btn btn-ghost btn-sm" onClick={() => setReporting(null)}>Cancel</button></div></form>}
        </div>
      </div>

      <div className="grid-3" style={{ gridTemplateColumns: 'repeat(auto-fit,minmax(320px,1fr))' }}>
        <section className="card stack"><h2>About</h2><p>{a.description}</p>
          {a.mode === 'online' && <p className="meta"><Link2 size={16} /> Meeting link is shared with confirmed participants: <code>{status === 'participant' || isOrg ? a.link : 'hidden until approved'}</code></p>}
          {a.rules.length > 0 && <><h3>Rules</h3><ul>{a.rules.map((r) => <li key={r}>{r}</li>)}</ul></>}{a.requirements && <><h3>Requirements</h3><p>{a.requirements}</p></>}</section>
        <section className="card stack"><h2>Organizer</h2>
          <Link to={`/profile/${org?.id}`} className="row" style={{ textDecoration: 'none' }}><Avatar name={org?.name} size={48} /><span><strong>{org?.name}</strong><br /><small>@{org?.username} · {org?.city}</small></span></Link>
          <h3>Participants ({a.participants.length}/{a.capacity})</h3>
          <div className="row">{a.participants.map((p) => <Link key={p} to={`/profile/${p}`} className="chip" style={{ textDecoration: 'none' }}>{who(p)?.name}</Link>)}{!a.participants.length && <small>No participants yet.</small>}</div>
          {a.waitlist.length > 0 && <small>{a.waitlist.length} on the waiting list</small>}</section>
      </div>

      {isOrg && a.status === 'upcoming' && (
        <section className="card stack"><h2>Manage activity</h2>
          <h3>Join requests ({a.requests.length})</h3>
          {a.requests.length === 0 ? <small>No pending requests.</small> : a.requests.map((r) => (
            <div key={r.userId} className="row between"><span className="row"><Avatar name={who(r.userId)?.name} size={32} />{who(r.userId)?.name}</span>
              <span className="row"><button className="btn btn-primary btn-sm" onClick={() => run(() => svc.decideRequest(a.id, r.userId, true), left > 0 ? 'Request accepted.' : 'Activity full – moved to waiting list.')}>Accept</button>
                <button className="btn btn-ghost btn-sm" onClick={() => run(() => svc.decideRequest(a.id, r.userId, false), 'Request rejected.')}>Reject</button></span></div>))}
          <h3>Participants</h3>{a.participants.map((p) => <div key={p} className="row between"><span>{who(p)?.name}</span>
            <button className="btn btn-ghost btn-sm" onClick={() => window.confirm('Remove this participant?') && run(() => svc.leave(a.id, p, true), 'Participant removed.')}>Remove</button></div>)}
          {a.waitlist.length > 0 && <><h3>Waiting list</h3><ol>{a.waitlist.map((w) => <li key={w}>{who(w)?.name}</li>)}</ol></>}
          <button className="btn btn-dark" style={{ justifySelf: 'start' }} onClick={() => window.confirm('Cancel this activity for everyone?') && run(() => svc.cancelActivity(a.id), 'Activity cancelled.')}>Cancel activity</button></section>)}

      <section className="card stack"><h2>Ratings & reviews</h2>
        {a.reviews.length === 0 && <small>No reviews yet.</small>}
        {a.reviews.map((r) => <div key={r.id}><strong>{who(r.userId)?.name}</strong> <span className="chip">{r.activityRating}/5 activity · {r.organizerRating}/5 organizer</span><p style={{ margin: '4px 0' }}>{r.text}</p><small>{fmtDay(r.at)}</small></div>)}
        {a.status === 'completed' && status === 'participant' && !a.reviews.some((r) => r.userId === user.id) && (
          <form className="stack" onSubmit={(e) => { e.preventDefault(); run(() => svc.addReview(a.id, { ...rev, userId: user.id }), 'Thanks for your review!'); }}>
            <h3>Leave a review</h3><div className="form-grid">
              {['activityRating', 'organizerRating'].map((k) => <label key={k} className="field">{k === 'activityRating' ? 'Activity' : 'Organizer'}<select value={rev[k]} onChange={(e) => setRev({ ...rev, [k]: Number(e.target.value) })}>{[5, 4, 3, 2, 1].map((n) => <option key={n} value={n}>{n}</option>)}</select></label>)}</div>
            <label className="field">Feedback<textarea rows={3} value={rev.text} onChange={(e) => setRev({ ...rev, text: e.target.value })} required /></label>
            <button className="btn btn-primary" style={{ justifySelf: 'start' }}>Submit review</button></form>)}</section>
    </div>
  );
}
