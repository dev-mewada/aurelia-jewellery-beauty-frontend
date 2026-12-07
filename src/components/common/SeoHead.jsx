import { Helmet } from 'react-helmet-async';
import { BRAND_CONFIG } from '../../theme/brand';

export default function SeoHead({
  title,
  description,
  canonicalPath = '',
  ogType = 'website',
  structuredData = null,
}) {
  const fullTitle = title ? `${title} | ${BRAND_CONFIG.name}` : `${BRAND_CONFIG.name} — ${BRAND_CONFIG.tagline}`;
  const metaDescription =
    description ||
    `${BRAND_CONFIG.name} — Luxury fine jewellery, modern accessories, and botanical skincare.`;
  const canonicalUrl = `${BRAND_CONFIG.siteUrl}${canonicalPath}`;

  return (
    <Helmet>
      <title>{fullTitle}</title>
      <meta name="description" content={metaDescription} />
      <link rel="canonical" href={canonicalUrl} />
      <meta property="og:title" content={fullTitle} />
      <meta property="og:description" content={metaDescription} />
      <meta property="og:type" content={ogType} />
      <meta property="og:url" content={canonicalUrl} />
      {structuredData && (
        <script type="application/ld+json">{JSON.stringify(structuredData)}</script>
      )}
    </Helmet>
  );
}
