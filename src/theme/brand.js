export const BRAND_CONFIG = {
  name: import.meta.env.VITE_APP_BRAND_NAME || 'AURELIA & CO.',
  monogram: 'A&C',
  tagline: import.meta.env.VITE_APP_BRAND_TAGLINE || 'Sculpted Light. Ritual Beauty.',
  siteUrl:
    import.meta.env.VITE_SITE_URL ||
    (typeof window !== 'undefined' ? window.location.origin : ''),
  supportEmail: 'concierge@aurelia-atelier.example',
  currencyCode: 'INR',
  currencySymbol: '₹',
  palette: {
    cream: '#F5EFE6',
    gold: '#C6A46A',
    charcoal: '#202020',
    white: '#FFFFFF',
    rose: '#D9B8B0',
    brown: '#49372F',
    border: '#E5DCCD',
    creamDark: '#EBE2D3',
  },
  announcements: [
    'Complimentary insured delivery on orders above ₹2,999',
    'Verified hallmark craftsmanship & dermatologist-tested botanical beauty',
    'Cash on Delivery available nationwide · AI Shopping Concierge online',
  ],
};

export const DEPARTMENT_TAXONOMY = [
  {
    key: 'jewellery',
    label: 'Jewellery',
    path: '/jewellery',
    sublinks: [
      { label: 'Rings', path: '/rings' },
      { label: 'Necklaces', path: '/necklaces' },
      { label: 'Earrings', path: '/earrings' },
      { label: 'Bracelets', path: '/bracelets' },
      { label: 'Pendants', path: '/pendants' },
      { label: 'Women Jewellery', path: '/women-jewellery' },
      { label: 'Men Jewellery', path: '/men-jewellery' },
      { label: 'Girls Jewellery', path: '/girls-jewellery' },
      { label: 'Kids Jewellery', path: '/kids-jewellery' },
      { label: 'Bangles', path: '/bangles' },
      { label: 'Chains', path: '/chains' },
      { label: 'Anklets', path: '/anklets' },
      { label: 'Watches', path: '/watches' },
    ],
  },
  {
    key: 'accessories',
    label: 'Accessories',
    path: '/accessories',
    sublinks: [
      { label: 'All Accessories', path: '/accessories' },
      { label: 'Bags & Clutches', path: '/shop?category=bags' },
      { label: 'Wallets', path: '/shop?category=wallets' },
      { label: 'Sunglasses', path: '/shop?category=sunglasses' },
      { label: 'Hair Accessories', path: '/shop?category=hair-accessories' },
      { label: 'Fashion Accessories', path: '/shop?category=fashion-accessories' },
    ],
  },
  {
    key: 'beauty',
    label: 'Beauty & Skincare',
    path: '/beauty',
    sublinks: [
      { label: 'Skincare', path: '/skincare' },
      { label: 'Face Wash', path: '/face-wash' },
      { label: 'Moisturizers', path: '/moisturizers' },
      { label: 'Face Creams', path: '/face-creams' },
      { label: 'Serums', path: '/serums' },
      { label: 'Sunscreen', path: '/sunscreen' },
      { label: 'Makeup', path: '/makeup' },
    ],
  },
];
