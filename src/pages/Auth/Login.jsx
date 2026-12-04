import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';
export default function Login() {
  const { login } = useAuth(); const navigate = useNavigate(); const from = useLocation().state?.from?.pathname;
  const [f, setF] = useState({ id: '', password: '' }); const [error, setError] = useState('');
  const submit = (e) => { e.preventDefault(); try { const u = login(f.id, f.password); navigate(from ?? (u.role === 'admin' ? '/admin' : '/discover')); } catch (err) { setError(err.message); } };
  return (
    <div className="container stack pad" style={{ maxWidth: 640 }}><h1 style={{ fontSize: '2.4rem', margin: 0 }}>Welcome back</h1>
      <form className="card stack" onSubmit={submit} noValidate>
        <label className="field">Username or email<input value={f.id} onChange={(e) => setF({ ...f, id: e.target.value })} autoComplete="username" autoCapitalize="none" spellCheck={false} /></label>
        <label className="field">Password<input type="password" value={f.password} onChange={(e) => setF({ ...f, password: e.target.value })} autoComplete="current-password" /></label>
        {error && <p role="alert" className="err" style={{ margin: 0 }}>{error}</p>}
        <div className="row between"><button className="btn btn-primary">Log in</button><span>No account? <Link to="/signup">Sign up</Link></span></div></form></div>
  );
}
