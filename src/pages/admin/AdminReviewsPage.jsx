import { useEffect, useState } from 'react';
import { useDispatch } from 'react-redux';
import { adminApi } from '../../services/adminApi';
import { pushToast } from '../../redux/slices/uiSlice';
import SeoHead from '../../components/common/SeoHead';

export default function AdminReviewsPage() {
  const dispatch = useDispatch();
  const [reviews, setReviews] = useState([]);

  const load = () => adminApi.getReviews().then(setReviews).catch(() => {});
  useEffect(() => { load(); }, []);

  const handleModerate = async (id, status) => {
    try {
      await adminApi.moderateReview(id, status);
      dispatch(pushToast({ severity: 'success', message: `Review marked as ${status}.` }));
      load();
    } catch (err) {
      dispatch(pushToast({ severity: 'error', message: err.message }));
    }
  };

  return (
    <>
      <SeoHead title="Review Moderation" />
      <div style={{ display: 'grid', gap: '1.5rem' }}>
        <h1 className="section-heading" style={{ margin: 0 }}>Reviews Moderation</h1>
        <div style={{ display: 'grid', gap: '1rem' }}>
          {!reviews.length ? (
            <div style={{ background: '#FFFFFF', border: '1px solid #E5DCCD', padding: '1.5rem' }}>No customer reviews submitted yet.</div>
          ) : (
            reviews.map((r) => (
              <div key={r.id} style={{ background: '#FFFFFF', border: '1px solid #E5DCCD', padding: '1.25rem', display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
                <div>
                  <strong>{r.product_name}</strong> · {r.rating}/5 ★ by {r.customer_name}
                  <p style={{ margin: '0.4rem 0 0', color: '#49372F' }}>{r.comment}</p>
                </div>
                <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                  <span style={{ fontSize: '0.78rem', textTransform: 'uppercase' }}>{r.status}</span>
                  <button type="button" className="btn-luxury btn-luxury-outline" style={{ padding: '0.35rem 0.7rem' }} onClick={() => handleModerate(r.id, 'approved')}>Approve</button>
                  <button type="button" className="btn-luxury btn-luxury-outline" style={{ padding: '0.35rem 0.7rem' }} onClick={() => handleModerate(r.id, 'rejected')}>Reject</button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </>
  );
}
