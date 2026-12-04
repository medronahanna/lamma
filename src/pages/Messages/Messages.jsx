import { useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Send } from 'lucide-react';
import VoiceButton from '../../components/common/VoiceButton.jsx';
import { useAuth } from '../../context/AuthContext.jsx';
import { useSync } from '../../hooks/useSync.js';
import { getConversations, markRead, send, unreadCount } from '../../services/chatService.js';
import { getUsers } from '../../services/userService.js';
import Avatar from '../../components/common/Avatar.jsx';
import { fmtDate, fmtTime } from '../../utils/format.js';

export default function Messages() {
  const { user } = useAuth(); const [sp, setSp] = useSearchParams();
  const users = useSync(getUsers);
  const convs = useSync(getConversations).filter((c) => c.members.includes(user.id))
    .sort((a, b) => new Date(b.messages.at(-1)?.at ?? 0) - new Date(a.messages.at(-1)?.at ?? 0));
  const [text, setText] = useState(''); const end = useRef(null);
  const active = convs.find((c) => c.id === sp.get('c')) ?? convs[0];
  const name = (uid) => users.find((u) => u.id === uid)?.name ?? 'Unknown';
  const title = (c) => (c.type === 'group' ? c.title : name(c.members.find((m) => m !== user.id)));
  const count = active?.messages.length;
  useEffect(() => { if (active) markRead(active.id, user.id); end.current?.scrollIntoView({ block: 'end' }); }, [active?.id, count, user.id]);  // eslint-disable-line
  const submit = (e) => { e.preventDefault(); if (!text.trim()) return; send(active.id, user.id, text); setText(''); };

  return (
    <div className="container pad"><div className="chat">
      <nav className="card chat-list" aria-label="Conversations"><h3>Messages</h3>
        {convs.map((c) => { const n = unreadCount(c, user.id); return (
          <button key={c.id} className="conv" aria-current={active?.id === c.id} onClick={() => setSp({ c: c.id })}>
            <Avatar name={title(c)} size={36} /><span><strong>{title(c)}</strong><br /><small>{c.type === 'group' ? 'Group · ' : ''}{c.messages.at(-1)?.text.slice(0, 28) ?? 'No messages yet'}</small></span>{n > 0 && <span className="unread">{n}</span>}</button>); })}</nav>
      <section className="card" style={{ display: 'flex', flexDirection: 'column', minHeight: 0 }} aria-label="Chat">
        {active ? <><h3>{title(active)}{active.type === 'group' && <small> · {active.members.length} members</small>}</h3>
          <div className="msgs">{active.messages.length === 0 && <small>No messages yet. Say hello!</small>}
            {active.messages.map((m) => <div key={m.id} className={`msg ${m.from === user.id ? 'mine' : ''}`}>{active.type === 'group' && m.from !== user.id && <small><strong>{name(m.from)}</strong></small>}{m.text}<small>{fmtDate(m.at).split(',')[0]} {fmtTime(m.at)}</small></div>)}<div ref={end} /></div>
          <form className="row" onSubmit={submit}><label style={{ flex: 1 }}><span className="sr">Message</span><input className="msg-input" value={text} onChange={(e) => setText(e.target.value)} placeholder="Write a message" /></label>
            <VoiceButton onText={(t) => setText((x) => `${x} ${t}`.trim())} label="Dictate a message" />
            <button className="btn btn-primary" aria-label="Send" disabled={!text.trim()}><Send size={16} /></button></form></> : <p>No conversations yet.</p>}</section></div></div>
  );
}
