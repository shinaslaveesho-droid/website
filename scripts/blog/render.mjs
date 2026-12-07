// Renders the Laveesho blog from blog/posts.json into static HTML, RSS, sitemap and llms.txt.
// usage: node scripts/blog/render.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
export const ROOT = path.resolve(here, '..', '..');
export const POSTS_FILE = path.join(ROOT, 'blog', 'posts.json');
const SITE = 'https://laveesho.com';
const OG_DEFAULT = `${SITE}/assets/og/skyline.jpg`;
const AUTHOR = { name: 'Mohammad Aquib', title: 'Founder & CEO, Laveesho', url: `${SITE}/about` };
const STATIC_PAGES = [
  ['/', 'Home'], ['/solutions', 'Solutions'], ['/solutions/ai-websites', 'AI Websites'], ['/solutions/software-development', 'Software Development'], ['/solutions/ai-video-production', 'AI Video Production'], ['/solutions/ai-automation', 'AI Automation'], ['/solutions/digital-growth', 'Digital Growth'], ['/solutions/it-solutions', 'IT Solutions'],
  ['/industries', 'Industries'], ['/work', 'Our Work'], ['/about', 'About'], ['/pricing', 'Pricing'], ['/blog', 'Insights (blog)'], ['/contact', 'Contact'], ['/privacy', 'Privacy']
];

export const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const slugify = s => String(s).toLowerCase().normalize('NFKD').replace(/[^\w\s-]/g, '').trim().replace(/[\s_]+/g, '-').replace(/-+/g, '-').slice(0, 80);
const fmtDate = iso => new Date(iso + 'T00:00:00Z').toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
const rfc822 = iso => new Date(iso + 'T05:00:00Z').toUTCString();
const stripTags = html => String(html).replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
export const wordCount = post => stripTags([post.quickAnswer, ...(post.keyTakeaways || []), ...post.sections.map(s => s.heading + ' ' + s.html), ...post.faq.map(f => f.question + ' ' + f.answer)].join(' ')).split(' ').filter(Boolean).length;

// Keep only the tags the format allows; drop event handlers and javascript: URLs.
export function sanitize(html) {
  return String(html)
    .replace(/<\s*(script|style|iframe|object|embed|img|svg|form|input|link|meta)[^>]*>[\s\S]*?(<\s*\/\s*\1\s*>|$)/gi, '')
    .replace(/<\s*(script|style|iframe|object|embed|img|svg|form|input|link|meta)[^>]*\/?>/gi, '')
    .replace(/\s(on\w+|style|class|id)\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/gi, '')
    .replace(/href\s*=\s*(["']?)\s*javascript:[^"'>\s]*\1/gi, 'href="#"')
    .replace(/<a\s+href="(https?:\/\/(?!laveesho\.com)[^"]+)"/gi, '<a href="$1" rel="noopener" target="_blank"');
}

export function loadPosts() {
  if (!fs.existsSync(POSTS_FILE)) return [];
  const posts = JSON.parse(fs.readFileSync(POSTS_FILE, 'utf8'));
  return posts.sort((a, b) => (a.date < b.date ? 1 : -1));
}
export function savePosts(posts) {
  fs.mkdirSync(path.dirname(POSTS_FILE), { recursive: true });
  fs.writeFileSync(POSTS_FILE, JSON.stringify(posts, null, 2) + '\n');
}
export function uniqueSlug(base, posts) {
  let slug = slugify(base) || 'post';
  const taken = new Set(posts.map(p => p.slug));
  if (!taken.has(slug)) return slug;
  for (let i = 2; i < 100; i++) if (!taken.has(`${slug}-${i}`)) return `${slug}-${i}`;
  return `${slug}-${Date.now()}`;
}

// ---------- shared chrome ----------
// The top bar, menu, closing call, footer, styles and script come from the main site's build
// (laveesho-tech-site/work/journey/world, `python3 tools/make_docs.py`), written here as shell.json, so the blog always
// matches the rest of laveesho.com. The class names below are styled by /world/d/doc.css.
const SHELL = JSON.parse(fs.readFileSync(path.join(here, 'shell.json'), 'utf8'));

function head({ title, description, url, image = OG_DEFAULT, jsonld, published, modified, type = 'website' }) {
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
<link rel="canonical" href="${esc(url)}">
<meta name="theme-color" content="#000000">
<meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1">
<meta property="og:type" content="${type}">
<meta property="og:site_name" content="Laveesho">
<meta property="og:locale" content="en_AE">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:url" content="${esc(url)}">
<meta property="og:image" content="${esc(image)}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
${published ? `<meta property="article:published_time" content="${published}T05:00:00+04:00">\n<meta property="article:modified_time" content="${modified || published}T05:00:00+04:00">\n<meta property="article:author" content="${AUTHOR.url}">\n<meta name="author" content="${AUTHOR.name}">` : ''}
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(title)}">
<meta name="twitter:description" content="${esc(description)}">
<meta name="twitter:image" content="${esc(image)}">
<link rel="alternate" type="application/rss+xml" title="Laveesho Insights" href="${SITE}/blog/feed.xml">
${SHELL.head}
<script type="application/ld+json">${JSON.stringify(jsonld)}</script>
</head>`;
}

const page = (main, key, seed = '') => `
<body>${SHELL.header}
<main id="main" data-page="${key}">${main}
${SHELL.closing.replace('{{seed}}', esc(seed))}
</div>
</main>${SHELL.footer}
</body>
</html>
`;

function card(p, feat = false) {
  return `<a class="bl-card${feat ? ' feat' : ''}" href="/blog/${esc(p.slug)}">
<span class="bl-m mono"><span class="bl-cat">${esc(p.category)}</span><span class="bl-d"><time datetime="${p.date}">${fmtDate(p.date)}</time></span><span>${p.readingMinutes} min read</span></span>
<span class="bl-t"><strong>${esc(p.title)}</strong><span class="bl-x">${esc(p.excerpt)}</span></span>
</a>`;
}

function sectionId(heading, i) { return slugify(heading).slice(0, 48) || `section-${i + 1}`; }

export function renderPost(post, posts) {
  const url = `${SITE}/blog/${post.slug}`;
  const image = post.image ? `${SITE}${post.image}` : OG_DEFAULT;
  const ids = post.sections.map((s, i) => sectionId(s.heading, i));
  const related = posts.filter(p => p.slug !== post.slug).sort((a, b) => (b.category === post.category) - (a.category === post.category)).slice(0, 3);
  const words = post.wordCount || wordCount(post);
  const jsonld = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'BlogPosting', '@id': `${url}#article`, headline: post.title, description: post.metaDescription, inLanguage: 'en',
        datePublished: `${post.date}T05:00:00+04:00`, dateModified: `${post.updated || post.date}T05:00:00+04:00`,
        author: { '@type': 'Person', '@id': `${SITE}/about#founder`, name: AUTHOR.name, jobTitle: 'Founder & CEO', url: AUTHOR.url, worksFor: { '@id': `${SITE}/#business` } },
        publisher: { '@type': 'Organization', '@id': `${SITE}/#business`, name: 'Laveesho', url: SITE, logo: { '@type': 'ImageObject', url: `${SITE}/assets/logo.webp` } },
        mainEntityOfPage: { '@type': 'WebPage', '@id': url }, image: [image], keywords: (post.tags || []).join(', '), articleSection: post.category, wordCount: words,
        isPartOf: { '@id': `${SITE}/blog#blog` }, about: post.focusKeyword,
        citation: (post.sources || []).map(s => ({ '@type': 'CreativeWork', name: s.title, url: s.url, publisher: s.publisher })),
        speakable: { '@type': 'SpeakableSpecification', cssSelector: ['.bl-qa p', '.bl-kt li'] }
      },
      { '@type': 'FAQPage', '@id': `${url}#faq`, mainEntity: post.faq.map(f => ({ '@type': 'Question', name: f.question, acceptedAnswer: { '@type': 'Answer', text: f.answer } })) },
      { '@type': 'BreadcrumbList', itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE}/` },
        { '@type': 'ListItem', position: 2, name: 'Insights', item: `${SITE}/blog` },
        { '@type': 'ListItem', position: 3, name: post.title, item: url }
      ] }
    ]
  };
  const shareText = encodeURIComponent(post.title);
  const main = `
<header class="pv-hero"><div class="pv-copy">
<p class="pv-k mono"><span>// 04_NODES</span><a href="/blog">Insights</a><span>${esc(post.category)}</span></p>
<h1 class="bl-h1" data-io data-d="240">${esc(post.title)}</h1>
<p class="lead" data-ios data-d="800">${esc(post.excerpt)}</p>
<p class="bl-meta mono"><span>By <a href="/about">${AUTHOR.name}</a>, ${esc(AUTHOR.title)}</span><span><time datetime="${post.date}">${fmtDate(post.date)}</time>${post.updated && post.updated !== post.date ? `, updated <time datetime="${post.updated}">${fmtDate(post.updated)}</time>` : ''}</span><span>${post.readingMinutes} min read</span></p>
</div></header>
<div class="pv-body">
<div class="bl-body">
<nav class="bl-toc" aria-label="On this page">
<details>
<summary>On this page</summary>
<ol>
${post.sections.map((s, i) => `<li><a href="#${ids[i]}">${esc(s.heading)}</a></li>`).join('\n')}
<li><a href="#faq">Questions people ask</a></li>
</ol>
</details>
<script>if (matchMedia('(min-width:1024px)').matches) document.currentScript.previousElementSibling.open = true;</script>
</nav>
<article class="bl-art">
<section class="bl-qa" aria-labelledby="qa-h"><h2 id="qa-h">Quick answer</h2><p>${esc(post.quickAnswer)}</p></section>
<section class="bl-kt" aria-labelledby="kt-h"><h2 id="kt-h">Key takeaways</h2><ul>${post.keyTakeaways.map(k => `<li>${esc(k)}</li>`).join('')}</ul></section>
${post.sections.map((s, i) => `<h2 id="${ids[i]}">${esc(s.heading)}</h2>\n${sanitize(s.html)}`).join('\n')}
<section class="bl-faq" id="faq" aria-labelledby="faq-h">
<h2 id="faq-h">Questions people ask</h2>
${post.faq.map(f => `<div><h3>${esc(f.question)}</h3><p>${esc(f.answer)}</p></div>`).join('\n')}
</section>
${(post.sources || []).length ? `<section class="bl-src" aria-labelledby="src-h"><h2 id="src-h">Sources</h2><ol>${post.sources.map(s => `<li><a href="${esc(s.url)}" rel="noopener nofollow" target="_blank">${esc(s.title)}</a>${s.publisher ? `, ${esc(s.publisher)}` : ''}${s.date ? `, ${esc(s.date)}` : ''}</li>`).join('')}</ol></section>` : ''}
${(post.tags || []).length ? `<ul class="bl-tags" aria-label="Topics">${post.tags.map(t => `<li>${esc(t)}</li>`).join('')}</ul>` : ''}
<p class="links" aria-label="Share">
<a href="https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}" rel="noopener" target="_blank">Share on LinkedIn</a>
<a href="https://wa.me/?text=${shareText}%20${encodeURIComponent(url)}" rel="noopener" target="_blank">Share on WhatsApp</a>
<a href="https://x.com/intent/tweet?text=${shareText}&amp;url=${encodeURIComponent(url)}" rel="noopener" target="_blank">Share on X</a>
</p>
<div class="bl-author"><b>${AUTHOR.name}</b>Founder &amp; CEO of Laveesho, an AI-powered digital and technology solutions company in Business Bay, Dubai. He writes here about what is changing in AI, search and marketing for businesses in the UAE.</div>
</article>
</div>
${related.length ? `<section class="ps bl-more" aria-labelledby="more-h"><h2 id="more-h" class="h3x" data-io>Keep reading</h2><div class="bl-grid">${related.map(p => card(p)).join('\n')}</div></section>` : ''}`;
  return head({ title: `${post.title} | Laveesho`, description: post.metaDescription, url, image, jsonld, published: post.date, modified: post.updated || post.date, type: 'article' }) + page(main, 'blog', `I read your article "${post.title}". `);
}

export function renderIndex(posts) {
  const url = `${SITE}/blog`;
  const shown = posts.slice(0, 60);
  const [first, ...rest] = shown;
  const jsonld = {
    '@context': 'https://schema.org',
    '@graph': [
      { '@type': 'Blog', '@id': `${url}#blog`, name: 'Laveesho Insights', url, description: 'AI, search, social media and marketing changes explained for Dubai and UAE businesses, from the Laveesho team.', inLanguage: 'en',
        publisher: { '@id': `${SITE}/#business` },
        blogPost: shown.map(p => ({ '@type': 'BlogPosting', headline: p.title, url: `${SITE}/blog/${p.slug}`, datePublished: `${p.date}T05:00:00+04:00`, author: { '@type': 'Person', name: AUTHOR.name } })) },
      { '@type': 'BreadcrumbList', itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE}/` },
        { '@type': 'ListItem', position: 2, name: 'Insights', item: url } ] }
    ]
  };
  const main = `
<header class="pv-hero"><div class="pv-copy">
<p class="pv-k mono"><span>// 04_NODES</span><span>Insights</span></p>
<h1 class="ttl pv-h" data-io data-d="240">Insights</h1>
<p class="lead" data-ios data-d="600">AI tools, search and social platform changes, and what they mean for businesses in Dubai and the UAE. Written by the Laveesho team.</p>
<p class="acts"><a class="txt mono" href="/blog/feed.xml">Follow by RSS</a></p>
</div></header>
<div class="pv-body">
<section class="ps bl-list" aria-label="Articles">
${first ? card(first, true) : '<p class="lead bl-none">The first article is on its way.</p>'}
${rest.length ? `<div class="bl-grid">${rest.map(p => card(p)).join('\n')}</div>` : ''}
</section>`;
  return head({ title: 'Insights: AI, Search and Marketing for Dubai Businesses | Laveesho', description: 'AI tools, search and social media changes explained for Dubai and UAE businesses. Practical articles from the Laveesho team.', url, jsonld }) + page(main, 'blog');
}

export function renderFeed(posts) {
  const items = posts.slice(0, 30).map(p => `<item>
<title>${esc(p.title)}</title>
<link>${SITE}/blog/${esc(p.slug)}</link>
<guid isPermaLink="true">${SITE}/blog/${esc(p.slug)}</guid>
<pubDate>${rfc822(p.date)}</pubDate>
<category>${esc(p.category)}</category>
<description>${esc(p.excerpt)}</description>
</item>`).join('\n');
  return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
<channel>
<title>Laveesho Insights</title>
<link>${SITE}/blog</link>
<atom:link href="${SITE}/blog/feed.xml" rel="self" type="application/rss+xml"/>
<description>Marketing, AI, SEO and social media news explained for Dubai and UAE businesses.</description>
<language>en</language>
<lastBuildDate>${new Date().toUTCString()}</lastBuildDate>
${items}
</channel>
</rss>
`;
}

export function renderSitemap(posts) {
  const file = path.join(ROOT, 'sitemap.xml');
  const existing = fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : '';
  const keep = [...existing.matchAll(/<url>[\s\S]*?<\/url>/g)].map(m => m[0]).filter(u => !/laveesho\.com\/blog/.test(u));
  const today = new Date().toISOString().slice(0, 10);
  const blog = [`  <url><loc>${SITE}/blog</loc><lastmod>${posts[0]?.updated || posts[0]?.date || today}</lastmod><changefreq>daily</changefreq></url>`,
    ...posts.map(p => `  <url><loc>${SITE}/blog/${esc(p.slug)}</loc><lastmod>${p.updated || p.date}</lastmod></url>`)];
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${keep.map(u => '  ' + u.trim()).join('\n')}
${blog.join('\n')}
</urlset>
`;
}

export function renderLlms(posts) {
  return `# Laveesho

> Laveesho is an AI-powered digital and technology solutions company in The Citadel Tower, Business Bay, Dubai. Solutions: AI websites, software and app development, AI video production, AI automation, digital growth (social media, SEO, ads) and IT solutions. Contact: business@laveesho.com, +971 50 394 0721.

${SHELL.llms || ''}
## Pages
${STATIC_PAGES.map(([p, n]) => `- [${n}](${SITE}${p})`).join('\n')}

## Blog posts (newest first)
${posts.map(p => `- [${p.title}](${SITE}/blog/${p.slug}): ${p.excerpt} (${p.date})`).join('\n')}
`;
}

export function buildAll(posts = loadPosts()) {
  const dir = path.join(ROOT, 'blog');
  fs.mkdirSync(dir, { recursive: true });
  for (const p of posts) fs.writeFileSync(path.join(dir, `${p.slug}.html`), renderPost(p, posts));
  fs.writeFileSync(path.join(dir, 'index.html'), renderIndex(posts));
  fs.writeFileSync(path.join(dir, 'feed.xml'), renderFeed(posts));
  fs.writeFileSync(path.join(ROOT, 'sitemap.xml'), renderSitemap(posts));
  fs.writeFileSync(path.join(ROOT, 'llms.txt'), renderLlms(posts));
  return posts.length;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const n = buildAll();
  console.log(`built blog: ${n} post(s)`);
}
