const SITE = 'https://learn.hewitt99.cn';

function setMeta(selector: string, attr: string, value: string) {
  const el = document.head.querySelector(selector);
  if (el) el.setAttribute(attr, value);
}

export function applyPageMeta(opts: { title: string; description: string; path: string; siteName: string }) {
  const url = `${SITE}${opts.path === '/' ? '/' : opts.path}`;
  document.title = opts.title;
  setMeta('meta[name="description"]', 'content', opts.description);
  setMeta('link[rel="canonical"]', 'href', url);
  setMeta('meta[property="og:url"]', 'content', url);
  setMeta('meta[property="og:site_name"]', 'content', opts.siteName);
  setMeta('meta[property="og:title"]', 'content', opts.title);
  setMeta('meta[property="og:description"]', 'content', opts.description);
  setMeta('meta[name="twitter:title"]', 'content', opts.title);
  setMeta('meta[name="twitter:description"]', 'content', opts.description);
}
