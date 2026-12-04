import { Link } from 'react-router-dom';
import { Bar, BarChart, CartesianGrid, Cell, Legend, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { Activity, CalendarClock, Flag, Gauge, UserCog, Users } from 'lucide-react';
import { useSync } from '../../hooks/useSync.js';
import { getUsers, isTimedOut } from '../../services/userService.js';
import { getActivities } from '../../services/activityService.js';
import { getReports } from '../../services/reportService.js';
import { getAllCategories } from '../../services/categoryService.js';

const C = { primary: '#176B5B', secondary: '#36A889', accent: '#F4B942', text: '#252B2A', bg: '#F4F1E8' };
const STATUS_COLOR = { upcoming: C.secondary, completed: C.primary, cancelled: C.accent };

export function Stat({ icon: Ic, label, value, hint }) {
  return <div className="card stat"><span className="ic"><Ic size={20} /></span><div><small>{label}</small><h2 style={{ margin: 0 }}>{value}</h2>{hint && <small>{hint}</small>}</div></div>;
}

export default function Overview() {
  const users = useSync(getUsers); const acts = useSync(getActivities); const reports = useSync(getReports); const cats = useSync(getAllCategories);
  const members = users.filter((u) => u.role !== 'admin');
  const upcoming = acts.filter((a) => a.status === 'upcoming');
  const seats = upcoming.reduce((s, a) => s + a.capacity, 0); const taken = upcoming.reduce((s, a) => s + a.participants.length, 0);
  const fill = seats ? Math.round((taken / seats) * 100) : 0;
  const openReports = reports.filter((r) => r.status === 'open').length;

  const byCategory = cats.map((c) => ({ name: c.name, Upcoming: acts.filter((a) => a.category === c.name && a.status === 'upcoming').length, Completed: acts.filter((a) => a.category === c.name && a.status === 'completed').length }))
    .filter((r) => r.Upcoming + r.Completed > 0).sort((a, b) => b.Upcoming + b.Completed - (a.Upcoming + a.Completed));
  const byStatus = ['upcoming', 'completed', 'cancelled'].map((s) => ({ name: s[0].toUpperCase() + s.slice(1), key: s, value: acts.filter((a) => a.status === s).length })).filter((s) => s.value > 0);
  const byCity = Object.entries(acts.reduce((m, a) => ({ ...m, [a.city]: (m[a.city] ?? 0) + 1 }), {})).map(([name, Activities]) => ({ name, Activities })).sort((a, b) => b.Activities - a.Activities);
  const topOrganizers = members.filter((u) => u.created > 0).sort((a, b) => b.created - a.created).slice(0, 5);

  return (
    <div className="container stack pad">
      <h1 style={{ fontSize: '2.4rem', margin: 0 }}>Admin overview</h1>
      <section className="grid-3" style={{ gridTemplateColumns: 'repeat(auto-fit,minmax(210px,1fr))' }} aria-label="Key numbers">
        <Stat icon={Users} label="Members" value={members.length} hint={`${members.filter((u) => u.blocked).length} banned · ${members.filter((u) => isTimedOut(u)).length} on timeout`} />
        <Stat icon={UserCog} label="Organizers" value={members.filter((u) => u.canOrganize).length} />
        <Stat icon={Activity} label="Activities" value={acts.length} hint={`${upcoming.length} upcoming`} />
        <Stat icon={Gauge} label="Seats filled (upcoming)" value={`${fill}%`} hint={`${taken} of ${seats} seats`} />
        <Stat icon={CalendarClock} label="Pending join requests" value={upcoming.reduce((s, a) => s + a.requests.length, 0)} />
        <Link to="/admin/reports" style={{ textDecoration: 'none' }}><Stat icon={Flag} label="Open reports" value={openReports} hint="Review in Reports" /></Link>
      </section>

      <div className="grid-3" style={{ gridTemplateColumns: 'repeat(auto-fit,minmax(340px,1fr))' }}>
        <section className="card stack" aria-labelledby="ch1"><h2 id="ch1">Activities by category</h2>
          <div className="chart" role="img" aria-label={`Activities by category: ${byCategory.map((c) => `${c.name} ${c.Upcoming + c.Completed}`).join(', ')}`}>
            <ResponsiveContainer width="100%" height={300}><BarChart data={byCategory} layout="vertical" margin={{ left: 20 }}>
              <CartesianGrid horizontal={false} stroke={C.text} strokeOpacity={0.12} /><XAxis type="number" allowDecimals={false} stroke={C.text} /><YAxis type="category" dataKey="name" width={90} stroke={C.text} />
              <Tooltip /><Legend /><Bar dataKey="Upcoming" stackId="a" fill={C.secondary} /><Bar dataKey="Completed" stackId="a" fill={C.primary} /></BarChart></ResponsiveContainer></div></section>
        <section className="card stack" aria-labelledby="ch2"><h2 id="ch2">Activity status</h2>
          <div className="chart" role="img" aria-label={`Status: ${byStatus.map((s) => `${s.name} ${s.value}`).join(', ')}`}>
            <ResponsiveContainer width="100%" height={300}><PieChart><Pie data={byStatus} dataKey="value" nameKey="name" innerRadius={60} outerRadius={105} paddingAngle={3} label>
              {byStatus.map((s) => <Cell key={s.key} fill={STATUS_COLOR[s.key]} stroke={C.bg} />)}</Pie><Tooltip /><Legend /></PieChart></ResponsiveContainer></div></section>
        <section className="card stack" aria-labelledby="ch3"><h2 id="ch3">Activities by city</h2>
          <div className="chart" role="img" aria-label={`Activities by city: ${byCity.map((c) => `${c.name} ${c.Activities}`).join(', ')}`}>
            <ResponsiveContainer width="100%" height={300}><BarChart data={byCity}><CartesianGrid vertical={false} stroke={C.text} strokeOpacity={0.12} /><XAxis dataKey="name" stroke={C.text} /><YAxis allowDecimals={false} stroke={C.text} />
              <Tooltip /><Bar dataKey="Activities" fill={C.primary} radius={[6, 6, 0, 0]} /></BarChart></ResponsiveContainer></div></section>
        <section className="card stack" aria-labelledby="ch4"><h2 id="ch4">Most active organizers</h2>
          {topOrganizers.length === 0 ? <small>No organizers yet.</small> : <table><thead><tr><th>Organizer</th><th>Created</th><th>Points</th></tr></thead>
            <tbody>{topOrganizers.map((u) => <tr key={u.id}><td><Link to={`/profile/${u.id}`}>{u.name}</Link></td><td>{u.created}</td><td>{u.points}</td></tr>)}</tbody></table>}</section>
      </div>
    </div>
  );
}
