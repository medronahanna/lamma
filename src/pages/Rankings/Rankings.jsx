import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';
import { useSync } from '../../hooks/useSync.js';
import { rankedUsers } from '../../services/userService.js';
import { achievementsFor } from '../../utils/achievements.js';
import Avatar from '../../components/common/Avatar.jsx';

const KEY = { all: 'points', weekly: 'weekly', monthly: 'monthly' };
export default function Rankings() {
  const { user } = useAuth(); const [period, setPeriod] = useState('all');
  const top = useSync(() => rankedUsers(period)).slice(0, 10);
  return (
    <div className="container stack pad"><h1 style={{ fontSize: '2.4rem', margin: 0 }}>Top 10 community members</h1>
      <div className="row" role="group" aria-label="Period">{['all', 'monthly', 'weekly'].map((p) => <button key={p} className="chip" aria-pressed={period === p} style={{ textTransform: 'capitalize' }} onClick={() => setPeriod(p)}>{p === 'all' ? 'All time' : p}</button>)}</div>
      <div className="card" style={{ overflowX: 'auto' }}><table><caption className="sr">Leaderboard</caption>
        <thead><tr><th>Rank</th><th>Member</th><th>Points</th><th>Joined</th><th>Created</th><th>Badges</th></tr></thead>
        <tbody>{top.map((u, i) => (
          <tr key={u.id} className={u.id === user?.id ? 'me-row' : ''}><td>{i + 1}</td>
            <td><Link to={`/profile/${u.id}`} className="row" style={{ textDecoration: 'none' }}><Avatar name={u.name} size={36} /><span>{u.name}<br /><small>@{u.username}{u.id === user?.id ? ' · you' : ''}</small></span></Link></td>
            <td>{u[KEY[period]]}</td><td>{u.joined}</td><td>{u.created}</td><td>{achievementsFor(u).filter((a) => a.unlocked).length}/6</td></tr>))}</tbody></table></div></div>
  );
}
