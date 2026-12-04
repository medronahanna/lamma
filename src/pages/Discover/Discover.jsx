import { useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { List, Map as MapIcon, Search, LocateFixed } from 'lucide-react';
import { useAuth } from '../../context/AuthContext.jsx';
import { useSync } from '../../hooks/useSync.js';
import { getActivities, spotsLeft, avgRating } from '../../services/activityService.js';
import { getUsers } from '../../services/userService.js';
import { recommend } from '../../utils/recommend.js';
import { CITIES } from '../../data/categories.js';
import { getCategories } from '../../services/categoryService.js';
import VoiceButton from '../../components/common/VoiceButton.jsx';
import ActivityCard from '../../components/activities/ActivityCard.jsx';
import ActivityMap from '../../components/activities/ActivityMap.jsx';

export default function Discover() {
  const { user } = useAuth();
  const [sp] = useSearchParams();
  const activities = useSync(getActivities); const users = useSync(getUsers); const CATEGORIES = useSync(getCategories);
  const [f, setF] = useState({ q: '', category: sp.get('cat') ?? '', mode: '', city: '', when: '', spots: 0, sort: user ? 'recommended' : 'soonest' });
  const [view, setView] = useState('list'); const [sel, setSel] = useState(null);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const catParam = sp.get('cat') ?? '';
  useEffect(() => { setF((x) => ({ ...x, category: catParam })); }, [catParam]);
  const onSelect = useCallback((id) => setSel(id), []);

  const days = { week: 7, month: 30 }[f.when];
  const rows = activities.filter((a) => a.status === 'upcoming')
    .filter((a) => !f.q || `${a.title} ${a.description} ${a.city}`.toLowerCase().includes(f.q.toLowerCase()))
    .filter((a) => !f.category || a.category === f.category).filter((a) => !f.mode || a.mode === f.mode)
    .filter((a) => !f.city || a.city === f.city).filter((a) => !days || (new Date(a.startsAt) - Date.now()) / 86400000 <= days)
    .filter((a) => spotsLeft(a) >= Number(f.spots))
    .map((a) => ({ a, ...recommend(a, user) }))
    .sort((x, y) => ({ recommended: y.score - x.score, soonest: new Date(x.a.startsAt) - new Date(y.a.startsAt),
      popular: y.a.participants.length - x.a.participants.length, rating: (avgRating(y.a) ?? 0) - (avgRating(x.a) ?? 0) }[f.sort]));
  const selected = rows.find((r) => r.a.id === sel);
  const org = (a) => users.find((u) => u.id === a.organizerId);

  return (
    <div className="container stack pad">
      <h1 style={{ fontSize: '2.4rem', margin: 0 }}>Discover activities</h1>
      <div className="card form-grid" role="search">
        <label className="field">Search<span className="row" style={{ position: 'relative' }}><Search size={16} style={{ position: 'absolute', left: 10 }} />
          <input style={{ paddingLeft: 32 }} value={f.q} onChange={set('q')} placeholder="Run, chess, Cairo…" /></span></label>
        <div className="field"><span>Voice search</span><VoiceButton onText={(t) => setF((x) => ({ ...x, q: t.replace(/[.؟?!]+$/, '') }))} label="Search by voice" /></div>
        <label className="field">Category<select value={f.category} onChange={set('category')}><option value="">All</option>{CATEGORIES.map((c) => <option key={c.name}>{c.name}</option>)}</select></label>
        <label className="field">Type<select value={f.mode} onChange={set('mode')}><option value="">Online & in person</option><option value="offline">In person</option><option value="online">Online</option></select></label>
        <label className="field">City<select value={f.city} onChange={set('city')}><option value="">All Egypt</option>{Object.keys(CITIES).map((c) => <option key={c}>{c}</option>)}</select></label>
        <label className="field">When<select value={f.when} onChange={set('when')}><option value="">Any date</option><option value="week">Next 7 days</option><option value="month">Next 30 days</option></select></label>
        <label className="field">Free spots<select value={f.spots} onChange={set('spots')}><option value={0}>Any</option><option value={1}>1+</option><option value={5}>5+</option><option value={10}>10+</option></select></label>
        <label className="field">Sort by<select value={f.sort} onChange={set('sort')}>{user && <option value="recommended">Recommended</option>}<option value="soonest">Soonest</option><option value="popular">Most popular</option><option value="rating">Top rated</option></select></label>
      </div>
      <div className="row between">
        <span className="row"><strong>{rows.length} activities</strong>
          {user?.city && <button className="btn btn-ghost btn-sm" onClick={() => setF({ ...f, city: user.city })}><LocateFixed size={14} /> Near me ({user.city})</button>}</span>
        <span className="row">
          <button className="btn btn-sm" style={view === 'list' ? { background: 'var(--primary)', color: 'var(--bg)' } : {}} onClick={() => setView('list')} aria-pressed={view === 'list'}><List size={14} /> List</button>
          <button className="btn btn-sm" style={view === 'map' ? { background: 'var(--primary)', color: 'var(--bg)' } : {}} onClick={() => setView('map')} aria-pressed={view === 'map'}><MapIcon size={14} /> Map</button>
        </span>
      </div>
      {rows.length === 0 ? <div className="card"><h3>No activities match</h3><p>Try removing a filter or searching a broader term.</p>
        <button className="btn btn-ghost" onClick={() => setF({ ...f, q: '', category: '', mode: '', city: '', when: '', spots: 0 })}>Clear filters</button></div>
        : view === 'list' ? <div className="grid-3">{rows.map(({ a, reasons }) => <ActivityCard key={a.id} activity={a} organizer={org(a)} reasons={user && f.sort === 'recommended' ? reasons : []} />)}</div>
        : <div className="stack"><ActivityMap activities={rows.map((r) => r.a)} selectedId={sel} onSelect={onSelect} />
            {selected ? <div style={{ maxWidth: 380 }}><ActivityCard activity={selected.a} organizer={org(selected.a)} reasons={selected.reasons} /></div> : <small>Select a pin to see the activity. Online activities are not shown on the map.</small>}</div>}
    </div>
  );
}
