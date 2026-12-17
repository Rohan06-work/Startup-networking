import { MetadataRoute } from 'next'

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://startupsync.app';

  const routes = [
    '',
    '/about',
    '/features',
    '/pricing',
    '/blog',
    '/jobs',
    '/startups',
    '/founders',
    '/community',
    '/events',
    '/careers',
    '/contact',
    '/privacy',
    '/terms',
    '/security',
  ];

  return routes.map((route) => ({
    url: `${baseUrl}${route}`,
    lastModified: new Date(),
    changeFrequency: route === '' || route === '/blog' || route === '/jobs' ? 'daily' : 'weekly',
    priority: route === '' ? 1 : 0.8,
  }));
}
