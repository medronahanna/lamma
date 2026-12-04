import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Check, MessageSquare, Search, UserMinus, UserPlus, X } from 'lucide-react';
import { useAuth } from '../../context/AuthContext.jsx';
import { useSync } from '../../hooks/useSync.js';
import { getUsers, isRestricted } from '../../services/userService.js';
import { cancelFriendRequest, friendStatus, getFriendRequests, removeFriend, respondFriendRequest, sendFriendRequest } from '../../services/friendService.js';
import { ensureDm } from '../../services/chatService.js';
import Avatar from '../../components/common/Avatar.jsx';
import VoiceButton from '../../components/common/VoiceButton.jsx';

export default function Friends() {
  const { user } = useAuth(); const navigate = useNavigate();
  const users = useSync(getUsers); const reqs = useSync(getFriendRequests);
  const [tab, setTab] = useState('friends'); const [q, setQ] = useState(''); const [msg, setMsg] = useState('');
  const me = users.find((u) => u.id === user.id) ?? user;
  const byId = (id) => users.find((u) => u.id === id);
  const friends = users.filter((u) => me.friends.includes(u.id));
  const incoming = reqs.filter((r) => r.to === me.id); const outgoing = reqs.filter((r) => r.from === me.id);
  const act = (fn, ok) => { try { fn(); setMsg(ok); } catch (e) { setMsg(e.message); } };
  const chat = (id) => navigate(`/messages?c=${ensureDm(me.id, id)}`);

  const shared = (u) => u.interests.filter((i) => me.interests.includes(i));
  const people = users.filter((u) => u.id !== me.id && u.role !== 'admin' && !isRestricted(u))
    .filter((u) => !q || `${u.name} ${u.username} ${u.city}`.toLowerCase().includes(q.toLowerCase()))
    .sort((a, b) => (shared(b).length + (b.city === me.city ? 1 : 0)) - (shared(a).length + (a.city === me.city ? 1 : 0)));

  const Person = ({ u, children, note }) => (
    <div className="row between person"><Link to={`/profile/${u.id}`} className="row" style={{ textDecoration: 'none' }}><Avatar name={u.name} size={42} />
      <span><strong>{u.name}</strong><br /><small>@{u.username} · {u.city}{note ? ` · ${note}` : ''}</small></span></Link><span className="row">{children}</span></div>);

  return (
    <div className="container stack pad" style={{ maxWidth: 860 }}>
      <h1 style={{ fontSize: '2.4rem', margin: 0 }}>Friends</h1>
      <div className="row" role="tablist" aria-label="Friends sections">
        {[['friends', `My friends (${friends.length})`], ['requests', `Requests (${incoming.length + outgoing.length})`], ['find', 'Find people']].map(([k, l]) => (
          <button key={k} role="tab" aria-selected={tab === k} className="chip" aria-pressed={tab === k} onClick={() => { setTab(k); setMsg(''); }}>{l}{k === 'requests' && incoming.length > 0 && <span className="count">{incoming.length}</span>}</button>))}</div>
      {msg && <p role="status" className="err" style={{ margin: 0 }}>{msg}</p>}

      {tab === 'friends' && <section className="card stack">{friends.length === 0 ? <p style={{ margin: 0 }}>No friends yet. Open “Find people” to connect with members who share your interests.</p>
        : friends.map((u) => <Person key={u.id} u={u}><button className="btn btn-primary btn-sm" onClick={() => chat(u.id)}><MessageSquare size={14} /> Message</button>
          <button className="btn btn-ghost btn-sm" onClick={() => window.confirm(`Remove ${u.name} from your friends?`) && act(() => removeFriend(me.id, u.id), `${u.name} was removed.`)} aria-label={`Remove ${u.name}`}><UserMinus size={14} /></button></Person>)}</section>}

      {tab === 'requests' && <>
        <section className="card stack"><h2>Received ({incoming.length})</h2>{incoming.length === 0 && <small>No pending requests.</small>}
          {incoming.map((r) => { const u = byId(r.from); return u && <Person key={r.id} u={u}><button className="btn btn-primary btn-sm" onClick={() => act(() => respondFriendRequest(r.id, true), `You and ${u.name} are now friends.`)}><Check size={14} /> Accept</button>
            <button className="btn btn-ghost btn-sm" onClick={() => act(() => respondFriendRequest(r.id, false), 'Request declined.')}><X size={14} /> Decline</button></Person>; })}</section>
        <section className="card stack"><h2>Sent ({outgoing.length})</h2>{outgoing.length === 0 && <small>You have no pending sent requests.</small>}
          {outgoing.map((r) => { const u = byId(r.to); return u && <Person key={r.id} u={u}><span className="chip">Pending</span>
            <button className="btn btn-ghost btn-sm" onClick={() => act(() => cancelFriendRequest(me.id, u.id), 'Request cancelled.')}>Cancel</button></Person>; })}</section></>}

      {tab === 'find' && <section className="card stack">
        <div className="row"><label className="field" style={{ flex: 1, minWidth: 220 }}>Search members<span className="row" style={{ position: 'relative', flexWrap: 'nowrap' }}><Search size={16} style={{ position: 'absolute', left: 10 }} />
          <input style={{ paddingLeft: 32 }} value={q} onChange={(e) => setQ(e.target.value)} placeholder="Name, username or city" /></span></label><VoiceButton onText={setQ} /></div>
        {people.length === 0 ? <p style={{ margin: 0 }}>No members match your search.</p> : people.map((u) => { const s = friendStatus(me.id, u.id); const sh = shared(u); return (
          <Person key={u.id} u={u} note={sh.length ? `Shared: ${sh.join(', ')}` : ''}>
            {s === 'none' && <button className="btn btn-primary btn-sm" onClick={() => act(() => sendFriendRequest(me.id, u.id), `Friend request sent to ${u.name}.`)}><UserPlus size={14} /> Add</button>}
            {s === 'sent' && <span className="chip">Request sent</span>}
            {s === 'received' && <button className="btn btn-accent btn-sm" onClick={() => act(() => sendFriendRequest(me.id, u.id), `You and ${u.name} are now friends.`)}>Accept request</button>}
            {s === 'friends' && <span className="chip chip-accent">Friends</span>}</Person>); })}</section>}
    </div>
  );
}
