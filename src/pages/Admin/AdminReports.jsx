import { Link } from 'react-router-dom';
import { Ban, Check, X, XCircle } from 'lucide-react';
import { useSync } from '../../hooks/useSync.js';
import { getReports, resolveReport } from '../../services/reportService.js';
import { getUsers, setBanned } from '../../services/userService.js';
import { cancelActivity, getActivities } from '../../services/activityService.js';
import { fmtDate } from '../../utils/format.js';

export default function AdminReports() {
  const reports = useSync(getReports); const users = useSync(getUsers); const acts = useSync(getActivities);
  const open = reports.filter((r) => r.status === 'open'); const done = reports.filter((r) => r.status !== 'open');
  const who = (id) => users.find((u) => u.id === id)?.name ?? 'Unknown';
  const target = (r) => (r.type === 'activity' ? acts.find((a) => a.id === r.targetId) : users.find((u) => u.id === r.targetId));
  const Item = ({ r }) => { const t = target(r); return (
    <div className="card stack"><div className="row between"><span className="row"><span className="chip chip-accent" style={{ textTransform: 'capitalize' }}>{r.type}</span>
      {t ? <Link to={r.type === 'activity' ? `/activities/${t.id}` : `/profile/${t.id}`}><strong>{t.title ?? t.name}</strong></Link> : <strong>Removed</strong>}</span><small>{fmtDate(r.at)} · by {who(r.by)}</small></div>
      <p style={{ margin: 0 }}>{r.reason}</p>
      {r.status === 'open' ? <div className="row">
        {t && r.type === 'activity' && t.status === 'upcoming' && <button className="btn btn-dark btn-sm" onClick={() => { cancelActivity(t.id); resolveReport(r.id, 'resolved'); }}><XCircle size={14} /> Cancel activity</button>}
        {t && r.type === 'user' && t.role !== 'admin' && !t.blocked && <button className="btn btn-dark btn-sm" onClick={() => window.confirm(`Ban ${t.name}?`) && (setBanned(t.id, true, r.reason), resolveReport(r.id, 'resolved'))}><Ban size={14} /> Ban user</button>}
        <button className="btn btn-primary btn-sm" onClick={() => resolveReport(r.id, 'resolved')}><Check size={14} /> Mark resolved</button>
        <button className="btn btn-ghost btn-sm" onClick={() => resolveReport(r.id, 'dismissed')}><X size={14} /> Dismiss</button></div>
        : <small style={{ textTransform: 'capitalize' }}>{r.status} · {fmtDate(r.resolvedAt)}</small>}</div>); };
  return (
    <div className="container stack pad"><h1 style={{ fontSize: '2.4rem', margin: 0 }}>Reports</h1>
      <h2>Open ({open.length})</h2>{open.length === 0 && <div className="card">No open reports. 🎉</div>}{open.map((r) => <Item key={r.id} r={r} />)}
      {done.length > 0 && <><h2>Handled ({done.length})</h2>{done.map((r) => <Item key={r.id} r={r} />)}</>}</div>
  );
}
