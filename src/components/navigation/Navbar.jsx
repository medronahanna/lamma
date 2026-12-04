import { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { Bell, LogOut, Menu, X } from 'lucide-react';
import Logo from '../common/Logo.jsx';
import { useAuth } from '../../context/AuthContext.jsx';
import { useSync } from '../../hooks/useSync.js';
import { unreadNotifications } from '../../services/notificationService.js';
import { totalUnread } from '../../services/chatService.js';
import { getFriendRequests } from '../../services/friendService.js';

const MEMBER = [['/discover', 'Discover'], ['/categories', 'Categories'], ['/create', 'Create activity'], ['/friends', 'Friends'], ['/messages', 'Messages'], ['/rankings', 'Rankings'], ['/profile', 'Profile']];
const LINKS = {
  guest: [['/discover', 'Discover'], ['/categories', 'Categories'], ['/rankings', 'Rankings']],
  user: MEMBER, organizer: MEMBER,
  admin: [['/admin', 'Overview'], ['/admin/users', 'Users'], ['/admin/activities', 'Activities'], ['/admin/categories', 'Categories'], ['/admin/reports', 'Reports']],
};

export default function Navbar() {
  const { role, user, logout } = useAuth();
  const navigate = useNavigate(); const [open, setOpen] = useState(false);
  const notifs = useSync(() => (user ? unreadNotifications(user.id) : 0));
  const msgs = useSync(() => (user && role !== 'admin' ? totalUnread(user.id) : 0));
  const friendReqs = useSync(() => (user ? getFriendRequests().filter((r) => r.to === user.id).length : 0));
  const badge = { '/messages': msgs, '/friends': friendReqs };
  const close = () => setOpen(false);
  return (
    <header className="nav"><div className="container nav-inner">
      <Logo to={role === 'admin' ? '/admin' : '/'} />
      <button className="btn btn-ghost nav-toggle" aria-expanded={open} aria-controls="main-nav" aria-label="Toggle menu" onClick={() => setOpen((o) => !o)}>{open ? <X size={18} /> : <Menu size={18} />}</button>
      <nav id="main-nav" className={`nav-links${open ? ' open' : ''}`} aria-label="Main">
        {LINKS[role].map(([to, label]) => (
          <NavLink key={to} to={to} end={to === '/admin' || to === '/profile'} onClick={close} className={({ isActive }) => 'link' + (isActive ? ' active' : '')}>
            {label}{badge[to] > 0 && <span className="count" aria-label={`${badge[to]} new`}>{badge[to]}</span>}
          </NavLink>))}
        {role === 'guest' ? <>
          <NavLink to="/login" onClick={close} className="btn btn-ghost">Log in</NavLink>
          <NavLink to="/signup" onClick={close} className="btn btn-primary">Sign up</NavLink>
        </> : <>
          {role !== 'admin' && <NavLink to="/notifications" onClick={close} className={({ isActive }) => 'link bell' + (isActive ? ' active' : '')} aria-label={`Notifications${notifs ? `, ${notifs} unread` : ''}`}><Bell size={18} />{notifs > 0 && <span className="count">{notifs}</span>}</NavLink>}
          <span className="badge-role">{role}</span>
          <button className="btn btn-ghost" onClick={() => { close(); logout(); navigate('/'); }} aria-label={`Log out ${user.name}`}><LogOut size={16} /> Log out</button>
        </>}
      </nav>
    </div></header>
  );
}
