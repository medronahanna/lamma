import { Link } from 'react-router-dom';

/**
 * LAMMA mark: three circles that overlap in the middle – three people (or three interests)
 * coming together into one plan. The Arabic word «لمّة» means exactly that: a gathering.
 * Uses only the five brand colours.
 */
export function LogoIcon({ size = 36, tile = true, title = 'LAMMA' }) {
  const ring = 'var(--primary)';
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" role="img" aria-label={title} focusable="false">
      {tile && <rect width="64" height="64" rx="18" fill="var(--primary)" />}
      <circle cx="22.5" cy="39" r="13" fill="var(--secondary)" stroke={ring} strokeWidth="3" />
      <circle cx="41.5" cy="39" r="13" fill="var(--bg)" stroke={ring} strokeWidth="3" />
      <circle cx="32" cy="24" r="13" fill="var(--accent)" stroke={ring} strokeWidth="3" />
    </svg>
  );
}

export default function Logo({ to = '/', size = 38, light = false, arabic = true }) {
  return (
    <Link to={to} className="logo" aria-label="LAMMA home" style={{ color: light ? 'var(--bg)' : 'var(--primary)' }}>
      <LogoIcon size={size} title="" />
      <span className="logo-text">
        <span className="logo-word">LAMMA</span>
        {arabic && <span className="logo-ar" lang="ar" dir="rtl">لمّة</span>}
      </span>
    </Link>
  );
}
