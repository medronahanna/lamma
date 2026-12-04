import { useNavigate } from 'react-router-dom';
import { Bell, CheckCheck, Trash2, UserPlus, CalendarCheck, CalendarX, Hourglass, Award, Star, Info, Inbox } from 'lucide-react';
import { useAuth } from '../../context/AuthContext.jsx';
import { useSync } from '../../hooks/useSync.js';
import { clearNotifications, markAllNotificationsRead, markNotificationRead, notificationsFor } from '../../services/notificationService.js';
import { fmtDate } from '../../utils/format.js';

const ICON = { request: Inbox, accepted: CalendarCheck, declined: CalendarX, cancelled: CalendarX, waitlist: Hourglass, friend: UserPlus, achievement: Award, review: Star, info: Info };

export default function Notifications() {
  const { user } = useAuth(); const navigate = useNavigate();
  const list = useSync(() => notificationsFor(user.id)); const unread = list.filter((n) => !n.read).length;
  const open = (n) => { markNotificationRead(n.id); if (n.link) navigate(n.link); };
  return (
    <div className="container stack pad" style={{ maxWidth: 780 }}>
      <div className="row between"><h1 style={{ fontSize: '2.4rem', margin: 0 }}>Notifications</h1>
        <span className="row">
          <button className="btn btn-ghost btn-sm" disabled={!unread} onClick={() => markAllNotificationsRead(user.id)}><CheckCheck size={14} /> Mark all read</button>
          <button className="btn btn-ghost btn-sm" disabled={!list.length} onClick={() => window.confirm('Delete all notifications?') && clearNotifications(user.id)}><Trash2 size={14} /> Clear</button></span></div>
      {list.length === 0 ? <div className="card stack"><Bell size={28} /><h3 style={{ margin: 0 }}>You’re all caught up</h3><p style={{ margin: 0 }}>Join requests, friend requests, badges and activity updates will show up here.</p></div>
        : <ul className="notif-list" aria-live="polite">{list.map((n) => { const Ic = ICON[n.type] ?? Bell; return (
          <li key={n.id}><button className={`notif ${n.read ? '' : 'new'}`} onClick={() => open(n)}>
            <span className="ic"><Ic size={18} /></span><span><strong style={{ fontWeight: n.read ? 500 : 700 }}>{n.text}</strong><br /><small>{fmtDate(n.at)}</small></span>
            {!n.read && <span className="dot" aria-label="Unread" />}</button></li>); })}</ul>}
    </div>
  );
}
