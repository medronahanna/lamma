import { Link } from 'react-router-dom';
import { CalendarDays, MapPin, Star, Users, Video } from 'lucide-react';
import CategoryIcon from '../common/CategoryIcon.jsx';
import Avatar from '../common/Avatar.jsx';
import { fmtDate } from '../../utils/format.js';
import { avgRating, spotsLeft } from '../../services/activityService.js';

export default function ActivityCard({ activity: a, organizer, reasons = [] }) {
  const rating = avgRating(a); const left = spotsLeft(a);
  return (
    <article className="card act-card">
      <div className="cover"><CategoryIcon name={a.category} size={44} />
        <span className="chip chip-accent" style={{ position: 'absolute', top: 10, left: 10 }}>{a.mode === 'online' ? 'Online' : 'In person'}</span></div>
      <div className="act-body">
        <span className="chip" style={{ justifySelf: 'start' }}>{a.category}</span>
        <h3 style={{ margin: 0 }}>{a.title}</h3>
        <div className="meta"><Avatar name={organizer?.name} size={22} /> {organizer?.name}</div>
        <div className="meta"><CalendarDays size={15} /> {fmtDate(a.startsAt)}</div>
        <div className="meta">{a.mode === 'online' ? <Video size={15} /> : <MapPin size={15} />} {a.mode === 'online' ? 'Online meeting' : `${a.venue}, ${a.city}`}</div>
        <div className="meta"><Users size={15} /> {a.participants.length}/{a.capacity} joined · {left > 0 ? `${left} spots left` : 'Full – waiting list'}
          {rating && <><Star size={15} style={{ marginLeft: 8 }} /> {rating.toFixed(1)}</>}</div>
        {reasons.length > 0 && <div className="why">{reasons.slice(0, 2).join(' · ')}</div>}
        <Link className="btn btn-primary" to={`/activities/${a.id}`} style={{ justifySelf: 'start', marginTop: 4 }}>{left > 0 ? 'View & join' : 'View details'}</Link>
      </div>
    </article>
  );
}
