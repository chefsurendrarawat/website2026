import type { APIRoute } from 'astro'
import { fetchSanity } from '@/lib/sanity'
import { blogPostsQuery } from '@/lib/queries'

const SITE = 'https://chefsurendrarawat.com'

const staticRoutes = [
  { path: '/', changefreq: 'weekly', priority: '1.0' },
  { path: '/about', changefreq: 'monthly', priority: '0.9' },
  { path: '/recipes', changefreq: 'weekly', priority: '0.95' },
  { path: '/acf', changefreq: 'monthly', priority: '0.85' },
  { path: '/awards', changefreq: 'monthly', priority: '0.85' },
  { path: '/videos', changefreq: 'weekly', priority: '0.85' },
  { path: '/book', changefreq: 'monthly', priority: '0.85' },
  { path: '/blog', changefreq: 'weekly', priority: '0.85' },
  { path: '/contact', changefreq: 'monthly', priority: '0.9' },
]

export const GET: APIRoute = async () => {
  const posts = (await fetchSanity<any[]>(blogPostsQuery)) || []
  const today = new Date().toISOString().split('T')[0]

  const staticXml = staticRoutes
    .map(
      (r) => `  <url>
    <loc>${SITE}${r.path}</loc>
    <lastmod>${today}</lastmod>
    <changefreq>${r.changefreq}</changefreq>
    <priority>${r.priority}</priority>
  </url>`
    )
    .join('\n')

  const blogXml = posts
    .filter((p) => p?.slug?.current)
    .map((p) => {
      const lastmod = p.publishedAt ? new Date(p.publishedAt).toISOString().split('T')[0] : today
      return `  <url>
    <loc>${SITE}/blog/${encodeURIComponent(p.slug.current)}</loc>
    <lastmod>${lastmod}</lastmod>
    <changefreq>monthly</changefreq>
    <priority>0.75</priority>
  </url>`
    })
    .join('\n')

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${staticXml}
${blogXml}
</urlset>`

  return new Response(xml, {
    headers: { 'Content-Type': 'application/xml; charset=utf-8' },
  })
}
