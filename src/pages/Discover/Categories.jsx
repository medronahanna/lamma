import { Link } from 'react-router-dom';
import { getCategories } from '../../services/categoryService.js';
import { getActivities } from '../../services/activityService.js';
import { useSync } from '../../hooks/useSync.js';
import CategoryIcon from '../../components/common/CategoryIcon.jsx';
export default function Categories() {
  const acts = useSync(getActivities).filter((a) => a.status === 'upcoming'); const CATEGORIES = useSync(getCategories);
  return (
    <div className="container stack pad"><h1 style={{ fontSize: '2.4rem', margin: 0 }}>Categories</h1>
      <div className="grid-3">{CATEGORIES.map((c) => (
        <Link key={c.name} to={`/discover?cat=${encodeURIComponent(c.name)}`} className="card" style={{ textDecoration: 'none' }}>
          <span className="avatar" style={{ width: 44, height: 44, background: 'var(--accent)' }}><CategoryIcon name={c.name} /></span>
          <h3 style={{ marginTop: 12 }}>{c.name}</h3><p style={{ color: 'var(--muted)' }}>{c.description}</p>
          <strong>{acts.filter((a) => a.category === c.name).length} upcoming</strong></Link>))}</div></div>
  );
}
