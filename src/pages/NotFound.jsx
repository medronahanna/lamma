import { Link } from 'react-router-dom';
export default function NotFound() {
  return (
    <div className="container pad"><div className="card stack" style={{ maxWidth: 560 }}>
      <h1 style={{ fontSize: '2.4rem', margin: 0 }}>Page not found</h1>
      <p style={{ margin: 0 }}>The page you are looking for does not exist or was moved.</p>
      <Link to="/" className="btn btn-primary" style={{ justifySelf: 'start' }}>Back to home</Link></div></div>
  );
}
