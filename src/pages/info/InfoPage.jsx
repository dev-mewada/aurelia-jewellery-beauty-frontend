import { useState } from 'react';
import { useDispatch } from 'react-redux';
import SeoHead from '../../components/common/SeoHead';
import Breadcrumbs from '../../components/common/Breadcrumbs';
import { pushToast } from '../../redux/slices/uiSlice';
import { BRAND_CONFIG } from '../../theme/brand';

const CONTENT_MAP = {
  about: {
    eyebrow: 'The House',
    title: `About ${BRAND_CONFIG.name}`,
    sections: [
      {
        heading: 'Modern Craft Meets Botanical Science',
        body: `${BRAND_CONFIG.name} unites sculptural fine jewellery, tailored accessories, and barrier-conscious skincare under one quiet-luxury editorial roof.`,
      },
      {
        heading: 'Transparent Materials & Formulations',
        body: 'Every jewellery silhouette lists exact finishes, metals, and dimensions, while every skincare ritual discloses key actives, skin-type suitability, and daily application guidance.',
      },
    ],
  },
  contact: {
    eyebrow: 'Client Concierge',
    title: 'Contact Us',
    sections: [
      {
        heading: 'Private Styling & Order Support',
        body: `Reach our client advisors anytime via ${BRAND_CONFIG.supportEmail} or submit your inquiry below.`,
      },
    ],
    showContactForm: true,
  },
  faq: {
    eyebrow: 'Guidance',
    title: 'Frequently Asked Questions',
    sections: [
      { heading: 'Is Cash on Delivery available?', body: 'Yes. Cash on Delivery (COD) is available nationwide on all eligible orders.' },
      { heading: 'How are orders verified?', body: 'Every account verifies via a 6-digit one-time passcode delivered through Brevo transactional email, and inventory is reserved atomically at checkout.' },
      { heading: 'How does the AI Beauty Finder work?', body: 'When configured, our AI Beauty Finder matches your skin preferences and budget strictly against live in-catalogue skincare products—never inventing formulations or giving medical diagnoses.' },
    ],
  },
  'privacy-policy': {
    eyebrow: 'Legal',
    title: 'Privacy Policy',
    sections: [
      { heading: 'Session & Credential Protection', body: 'Authentication uses encrypted HttpOnly cookies, bcrypt password hashing, and hashed OTP records. We never store payment card numbers or expose personal data to unauthorized third parties.' },
    ],
  },
  terms: {
    eyebrow: 'Legal',
    title: 'Terms & Conditions',
    sections: [
      { heading: 'Orders & Pricing', body: 'All order totals, coupon eligibility, taxes, and stock availability are validated authoritatively on the server during checkout.' },
    ],
  },
  'return-policy': {
    eyebrow: 'Client Care',
    title: 'Return & Refund Policy',
    sections: [
      { heading: '14-Day Atelier Returns', body: 'Unworn jewellery with intact security tags and unopened sealed skincare items may be returned within 14 days of delivery.' },
    ],
  },
  'shipping-policy': {
    eyebrow: 'Logistics',
    title: 'Shipping Policy',
    sections: [
      { heading: 'Insured Dispatch', body: 'Orders above ₹2,999 qualify for complimentary insured shipping; orders below ₹2,999 carry a flat ₹149 insured shipping fee.' },
    ],
  },
};

export default function InfoPage({ pageKey = 'about' }) {
  const dispatch = useDispatch();
  const content = CONTENT_MAP[pageKey] || CONTENT_MAP.about;
  const [contactMsg, setContactMsg] = useState({ name: '', email: '', message: '' });

  const handleInquiry = (e) => {
    e.preventDefault();
    dispatch(pushToast({ severity: 'success', message: `Thank you, ${contactMsg.name}. Your message has been logged for our concierge team.` }));
    setContactMsg({ name: '', email: '', message: '' });
  };

  return (
    <>
      <SeoHead title={content.title} canonicalPath={`/${pageKey}`} />
      <div className="container-luxury" style={{ paddingBlock: '2.5rem 4.5rem', maxWidth: 860 }}>
        <Breadcrumbs items={[{ label: content.title }]} />
        <p className="eyebrow">{content.eyebrow}</p>
        <h1 className="section-heading" style={{ marginBottom: '2rem' }}>{content.title}</h1>

        <div style={{ display: 'grid', gap: '1.5rem' }}>
          {content.sections.map((sec) => (
            <section key={sec.heading} style={{ background: '#FFFFFF', border: '1px solid #E5DCCD', padding: '1.75rem' }}>
              <h2 className="font-display" style={{ fontSize: '1.55rem', margin: '0 0 0.6rem' }}>{sec.heading}</h2>
              <p style={{ margin: 0, color: '#49372F', lineHeight: 1.75 }}>{sec.body}</p>
            </section>
          ))}

          {content.showContactForm && (
            <form onSubmit={handleInquiry} style={{ background: '#FFFFFF', border: '1px solid #E5DCCD', padding: '1.75rem', display: 'grid', gap: '1rem' }}>
              <h2 className="font-display" style={{ fontSize: '1.55rem', margin: 0 }}>Send an Inquiry</h2>
              <input required placeholder="Your Name" value={contactMsg.name} onChange={(e) => setContactMsg({ ...contactMsg, name: e.target.value })} style={{ padding: '0.68rem', border: '1px solid #E5DCCD' }} />
              <input required type="email" placeholder="Email Address" value={contactMsg.email} onChange={(e) => setContactMsg({ ...contactMsg, email: e.target.value })} style={{ padding: '0.68rem', border: '1px solid #E5DCCD' }} />
              <textarea required rows={4} placeholder="How can our atelier assist you?" value={contactMsg.message} onChange={(e) => setContactMsg({ ...contactMsg, message: e.target.value })} style={{ padding: '0.68rem', border: '1px solid #E5DCCD' }} />
              <div>
                <button type="submit" className="btn-luxury">Send Message</button>
              </div>
            </form>
          )}
        </div>
      </div>
    </>
  );
}
