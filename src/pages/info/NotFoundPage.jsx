import { Link } from 'react-router-dom';
import SeoHead from '../../components/common/SeoHead';

export default function NotFoundPage() {
  return (
    <>
      <SeoHead title="Page Not Found" />
      <div className="container-luxury" style={{ paddingBlock: '6rem', textAlign: 'center' }}>
        <p className="eyebrow">404</p>
        <h1 className="section-heading">This Atelier Room Could Not Be Found</h1>
        <p style={{ color: '#49372F', maxWidth: 460, margin: '1rem auto 2rem' }}>
          The page you requested may have moved or been archived.
        </p>
        <Link to="/" className="btn-luxury">Return Home</Link>
      </div>
    </>
  );
}
