import Logo from '../common/Logo.jsx';
export default function Footer() {
  return (
    <footer className="footer"><div className="container" style={{ display: 'flex', justifyContent: 'space-between', gap: 24, flexWrap: 'wrap', alignItems: 'end' }}>
      <div><Logo light /><p style={{ marginTop: 12, marginBottom: 0 }}>Turn shared interests into real plans.</p></div>
      <small style={{ color: 'var(--bg)', opacity: .8 }}>Fictional data only. Map tiles © OpenStreetMap contributors.</small>
    </div></footer>
  );
}
