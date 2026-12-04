import type { MetadataRoute } from 'next';
import { site } from '@/lib/site';
import { comingSoonOn } from '@/lib/coming-soon';

export default function robots(): MetadataRoute.Robots {
  if (comingSoonOn) return { rules: { userAgent: '*', disallow: '/' } };
  return {
    rules: { userAgent: '*', allow: '/', disallow: ['/account', '/basket', '/login', '/api'] },
    sitemap: `${site.url}/sitemap.xml`,
  };
}
