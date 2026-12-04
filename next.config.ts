import type { NextConfig } from 'next';

// Old static URLs (/finance.html etc.) keep working after the move to Next.js.
const legacyPages: Record<string, string> = {
  index: '/',
  bike: '/used-bikes',
  reserve: '/used-bikes',
  account: '/account',
  'account-orders': '/account/orders',
  'account-saved': '/account/saved',
  'account-documents': '/account/documents',
  'account-part-exchange': '/account/part-exchange',
  'account-details': '/account/details',
};

const oldWordPressPages: [string, string][] = [
  ['/about-us', '/about'],
  ['/contact-us', '/contact'],
  ['/book-your-service', '/workshop'],
  ['/help-support', '/faq'],
  ['/store/product/:slug*', '/accessories'],
  ['/store/:path*', '/accessories'],
  ['/shop', '/accessories'],
  ['/shop-2', '/accessories'],
  ['/product-category/:path*', '/used-bikes'],
  ['/product/:slug*', '/used-bikes'],
  ['/cart', '/basket'],
  ['/my-account/:path*', '/account'],
];

const nextConfig: NextConfig = {
  turbopack: { root: import.meta.dirname },
  // Emails attach the logo from disk, so serverless functions must ship it.
  outputFileTracingIncludes: { '/**': ['./public/assets/images/logo/gearup-logo-email.png'] },
  async redirects() {
    return [
      ...Object.entries(legacyPages).map(([page, destination]) => ({
        source: `/${page}.html`,
        destination,
        permanent: true,
      })),
      { source: '/:page.html', destination: '/:page', permanent: true },
      // Pages from the old WordPress site that Google still lists (domain moved here on 4 Dec 2026).
      ...oldWordPressPages.map(([source, destination]) => ({ source, destination, permanent: true })),
      // The Vercel address is not the public site: send visitors and staff to the real domain.
      {
        source: '/:path*',
        has: [{ type: 'host' as const, value: 'gearup-umber.vercel.app' }],
        destination: 'https://www.gearupmotorcycles.co.uk/:path*',
        permanent: true,
      },
    ];
  },
};

export default nextConfig;
