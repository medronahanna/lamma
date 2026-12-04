import { useState } from 'react';
import { Eye, EyeOff, Plus } from 'lucide-react';
import { useSync } from '../../hooks/useSync.js';
import { addCategory, getAllCategories, getHiddenCategories, toggleCategory } from '../../services/categoryService.js';
import { getActivities } from '../../services/activityService.js';
import CategoryIcon from '../../components/common/CategoryIcon.jsx';

export default function AdminCategories() {
  const cats = useSync(getAllCategories); const hidden = useSync(getHiddenCategories); const acts = useSync(getActivities);
  const [f, setF] = useState({ name: '', description: '' }); const [msg, setMsg] = useState('');
  const submit = (e) => { e.preventDefault(); try { addCategory(f.name, f.description); setF({ name: '', description: '' }); setMsg('Category added.'); } catch (x) { setMsg(x.message); } };
  return (
    <div className="container stack pad"><h1 style={{ fontSize: '2.4rem', margin: 0 }}>Categories</h1>
      <form className="card stack" onSubmit={submit}><h2>Add a category</h2>
        <div className="form-grid"><label className="field">Name<input value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} /></label>
          <label className="field">Description<input value={f.description} onChange={(e) => setF({ ...f, description: e.target.value })} /></label></div>
        {msg && <p role="status" className="err" style={{ margin: 0 }}>{msg}</p>}
        <button className="btn btn-primary" style={{ justifySelf: 'start' }}><Plus size={16} /> Add category</button></form>
      <div className="card" style={{ overflowX: 'auto' }}><table><caption className="sr">Categories</caption>
        <thead><tr><th>Category</th><th>Upcoming</th><th>All time</th><th>Visibility</th></tr></thead>
        <tbody>{cats.map((c) => { const off = hidden.includes(c.name); return (
          <tr key={c.name} style={off ? { opacity: .6 } : undefined}><td><span className="row" style={{ flexWrap: 'nowrap' }}><span className="avatar" style={{ width: 34, height: 34, background: 'var(--accent)' }}><CategoryIcon name={c.name} size={16} /></span><span><strong>{c.name}</strong>{c.custom && <span className="chip" style={{ marginLeft: 6 }}>Custom</span>}<br /><small>{c.description}</small></span></span></td>
            <td>{acts.filter((a) => a.category === c.name && a.status === 'upcoming').length}</td><td>{acts.filter((a) => a.category === c.name).length}</td>
            <td><button className="btn btn-ghost btn-sm" onClick={() => toggleCategory(c.name)} aria-pressed={!off}>{off ? <><EyeOff size={14} /> Hidden</> : <><Eye size={14} /> Visible</>}</button></td></tr>); })}</tbody></table></div>
      <small>Hidden categories disappear from sign-up, filters and the create form. Existing activities keep their category.</small></div>
  );
}
