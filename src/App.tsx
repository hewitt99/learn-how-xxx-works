import { Suspense, lazy, useEffect, useMemo, useState, type MouseEvent } from 'react';
import Hub from './Hub';
import { applyPageMeta } from './meta';
import { navigate, normalizePath } from './nav';
import { findTopic } from './topics';

const HUB_META = {
  title: '学习入口 | Learn Hub',
  description: 'learn.hewitt99.cn 的学习入口。按分类浏览已经写好的交互教程，并用搜索快速找到课题。',
  path: '/',
  siteName: '学习入口',
};

function usePathname() {
  const [path, setPath] = useState(() => normalizePath(window.location.pathname));
  useEffect(() => {
    const sync = () => setPath(normalizePath(window.location.pathname));
    window.addEventListener('popstate', sync);
    return () => window.removeEventListener('popstate', sync);
  }, []);
  return path;
}

function onInternalClick(e: MouseEvent<HTMLDivElement>) {
  if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
  const a = (e.target as HTMLElement).closest('a');
  if (!a) return;
  const href = a.getAttribute('href');
  if (!href || href.startsWith('http') || href.startsWith('mailto:') || a.target === '_blank') return;
  if (href.startsWith('#')) return;
  const url = new URL(href, window.location.origin);
  if (url.origin !== window.location.origin) return;
  e.preventDefault();
  navigate(`${url.pathname}${url.search}${url.hash}`);
  if (url.hash) {
    const id = url.hash.slice(1);
    requestAnimationFrame(() => document.getElementById(id)?.scrollIntoView());
  } else {
    window.scrollTo(0, 0);
  }
}

export default function App() {
  const path = usePathname();
  const topic = findTopic(path);
  const TopicPage = useMemo(() => (topic ? lazy(topic.load) : null), [topic]);

  useEffect(() => {
    if (path === '/') {
      applyPageMeta(HUB_META);
      return;
    }
    if (topic) {
      applyPageMeta({
        title: topic.pageTitle,
        description: topic.description,
        path: `/${topic.slug}`,
        siteName: topic.title,
      });
      return;
    }
    applyPageMeta({
      title: '未找到课题 | Learn Hub',
      description: HUB_META.description,
      path,
      siteName: '学习入口',
    });
  }, [path, topic]);

  return (
    <div onClick={onInternalClick}>
      {path === '/' && <Hub />}
      {topic && TopicPage && (
        <Suspense
          fallback={
            <p className="route-fallback mono" role="status">
              正在载入课题…
            </p>
          }
        >
          <TopicPage />
        </Suspense>
      )}
      {path !== '/' && !topic && (
        <main className="hub-main">
          <div className="card">
            <h1 className="mono">没有这个课题</h1>
            <p className="muted">回到入口看看已经写好的内容。</p>
            <p>
              <a className="btn primary" href="/">
                返回入口
              </a>
            </p>
          </div>
        </main>
      )}
    </div>
  );
}
