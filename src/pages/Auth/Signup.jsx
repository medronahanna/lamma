import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';
import { register } from '../../services/userService.js';
import { CITIES } from '../../data/categories.js';
import { getInterestNames } from '../../services/categoryService.js';
import { useSync } from '../../hooks/useSync.js';
export default function Signup() {
  const { loginAs } = useAuth(); const navigate = useNavigate(); const INTERESTS = useSync(getInterestNames);
  const [f, setF] = useState({ name: '', username: '', email: '', password: '', city: 'Cairo', interests: [] }); const [err, setErr] = useState({});
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const toggle = (i) => setF({ ...f, interests: f.interests.includes(i) ? f.interests.filter((x) => x !== i) : [...f.interests, i] });
  const submit = (e) => {
    e.preventDefault(); const v = {};
    if (f.name.trim().length < 2) v.name = 'Enter your full name.'; if (!/^[a-z0-9_]{3,20}$/i.test(f.username)) v.username = '3–20 letters, numbers or underscores.';
    if (!/^\S+@\S+\.\S+$/.test(f.email)) v.email = 'Enter a valid email.'; if (f.password.length < 8) v.password = 'Use at least 8 characters.';
    if (f.interests.length < 1) v.interests = 'Pick at least one interest.'; setErr(v); if (Object.keys(v).length) return;
    try { loginAs(register(f)); navigate('/discover'); } catch (x) { setErr({ form: x.message }); }
  };
  const E = ({ k }) => (err[k] ? <span className="err" role="alert">{err[k]}</span> : null);
  return (
    <div className="container pad"><form className="card stack" style={{ maxWidth: 680 }} onSubmit={submit} noValidate><h1 style={{ fontSize: '2.2rem', margin: 0 }}>Join LAMMA</h1>
      <div className="form-grid"><label className="field">Full name<input value={f.name} onChange={set('name')} /><E k="name" /></label>
        <label className="field">Username<input value={f.username} onChange={set('username')} /><E k="username" /></label>
        <label className="field">Email<input type="email" value={f.email} onChange={set('email')} /><E k="email" /></label>
        <label className="field">Password<input type="password" value={f.password} onChange={set('password')} /><E k="password" /></label>
        <label className="field">City<select value={f.city} onChange={set('city')}>{Object.keys(CITIES).map((c) => <option key={c}>{c}</option>)}</select></label></div>
      <fieldset style={{ border: 0, padding: 0 }}><legend style={{ fontWeight: 600 }}>Your interests</legend><div className="row" style={{ marginTop: 8 }}>{INTERESTS.map((i) => <button type="button" key={i} className="chip" aria-pressed={f.interests.includes(i)} onClick={() => toggle(i)}>{i}</button>)}</div><E k="interests" /></fieldset>
      {err.form && <p role="alert" className="err">{err.form}</p>}
      <div className="row between"><button className="btn btn-primary">Create account</button><span>Have an account? <Link to="/login">Log in</Link></span></div></form></div>
  );
}
