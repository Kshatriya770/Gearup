import { getPageContent } from '@/server/services/page-content';
import type { Metadata } from 'next';
import Link from 'next/link';
import { Icon } from '@/components/ui/Icon';
import { getPublishedPosts } from '@/server/services/blog';
import { pageMetadata } from '@/server/services/cms';
import '@/styles/pages/blog.css';

export function generateMetadata(): Promise<Metadata> {
  return pageMetadata('/blog', { title: 'Blog', description: 'News, motorcycle stories and updates from GearUp Motorcycles.' });
}

export default async function BlogPage() {
  const copy = await getPageContent('blog');
  const posts = await getPublishedPosts();
  return <div className="pg-blog">
    <section className="phero"><div className="slab" aria-hidden="true" /><div className="wrap blog-intro"><div className="crumbs"><Link href="/">{copy.LinkHome}</Link><span className="s">/</span><span>{copy.spanBlog}</span></div><h1 className="disp">{copy.h1TheGearUp}{" "}<em>{copy.emBlog}</em></h1><p className="lede">{copy.pNewsMotorcycleStoriesAndUpdatesFromTheTeam}</p></div></section>
    <section className="sec"><div className="wrap">
      {posts.length ? <div className="blog-grid">{posts.map((post) => <article className="blog-card" key={post.slug}>
        {post.coverUrl && <Link href={`/blog/${post.slug}`} tabIndex={-1} aria-hidden="true">
{/* eslint-disable-next-line @next/next/no-img-element */}
<img src={post.coverUrl} alt="" loading="lazy" /></Link>}
        {post.publishedAt && <time dateTime={post.publishedAt}>{new Date(post.publishedAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Europe/London' })}</time>}
        <h2><Link href={`/blog/${post.slug}`}>{post.title}</Link></h2><p>{post.excerpt}</p><Link href={`/blog/${post.slug}`} className="lnk" aria-label={`Read ${post.title}`}>{copy.LinkReadArticle}{" "}<Icon name="right" /></Link>
      </article>)}</div> : <div className="blog-empty"><Icon name="doc" /><h2 className="disp">{copy.h2MoreFromGearUpSoon}</h2><p>{copy.pOurLatestNewsAndArticlesWillAppearHereIn}</p><div className="ctas"><Link href="/used-bikes" className="btn btn-red">{copy.LinkBrowseBikes}{" "}<Icon name="right" /></Link><Link href="/contact" className="btn btn-line">{copy.LinkContactUs}</Link></div></div>}
    </div></section>
  </div>;
}
