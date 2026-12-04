import { Link } from 'react-router-dom';
import { LogoIcon } from '../../components/common/Logo.jsx';
import ActivityCard from '../../components/activities/ActivityCard.jsx';
import { useSync } from '../../hooks/useSync.js';
import { getActivities } from '../../services/activityService.js';
import { getUsers } from '../../services/userService.js';
import { getCategories } from '../../services/categoryService.js';
import CategoryIcon from '../../components/common/CategoryIcon.jsx';

export default function Home() {
  const acts = useSync(getActivities); const users = useSync(getUsers); const CATEGORIES = useSync(getCategories);
  const featured = acts.filter((a) => a.status === 'upcoming').sort((a, b) => b.participants.length - a.participants.length).slice(0, 3);
  const stats = [[users.filter((u) => u.role !== 'admin').length, 'members'], [acts.length, 'activities'], [new Set(acts.map((a) => a.city)).size, 'cities across Egypt']];
  return (
    <div className="container stack">
      <section className="hero"><div><h1>Find your people. Make a plan.</h1>
        <p style={{ fontSize: '1.15rem', color: 'var(--muted)' }}>LAMMA connects people through what they already love: a morning run in Asyut, a board-game night in Cairo, a sunrise photo trip in Luxor.</p>
        <div className="row"><Link to="/discover" className="btn btn-accent">Browse activities</Link><Link to="/signup" className="btn btn-ghost">Create an account</Link></div></div>
        <div className="hero-art" aria-hidden="true"><LogoIcon size={170} tile={false} /></div></section>
      <section className="row" aria-label="Community statistics">{stats.map(([n, l]) => <div key={l} className="card" style={{ flex: 1, minWidth: 180 }}><h2 style={{ margin: 0 }}>{n}</h2><small>{l}</small></div>)}</section>
      <section className="stack"><h2>Popular right now</h2><div className="grid-3">{featured.map((a) => <ActivityCard key={a.id} activity={a} organizer={users.find((u) => u.id === a.organizerId)} />)}</div></section>
      <section className="stack"><h2>Browse by interest</h2><div className="row">{CATEGORIES.map((c) => <Link key={c.name} to={`/discover?cat=${encodeURIComponent(c.name)}`} className="chip" style={{ textDecoration: 'none', padding: '8px 14px' }}><CategoryIcon name={c.name} size={16} />{c.name}</Link>)}</div></section>
      <section className="stack"><h2>How LAMMA works</h2><div className="grid-3">{[['Pick your interests', 'Tell us what you enjoy and we match you with activities.'], ['Join or host', 'Request a spot, or create your own activity as an organizer.'], ['Meet, chat, grow', 'Chat with your group, rate the experience and earn badges.']].map(([t, d]) => <div key={t} className="card"><h3>{t}</h3><p style={{ margin: 0 }}>{d}</p></div>)}</div></section>
    </div>
  );
}
