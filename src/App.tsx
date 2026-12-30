import { Suspense, lazy, useEffect, useMemo, useState, type ComponentType, type MouseEvent } from 'react';
import Hub from './Hub';
import { findProblem } from './algorithms/registry';
import { applyPageMeta } from './meta';
import { navigate, normalizePath } from './nav';
import { findTopic } from './topics';

const HUB_META = {
  title: '万物如何运转 | How things work',
  description: '拆开看看万物如何运转。从已经写好的交互课题开始，按分类浏览，也可以搜索。',
  path: '/',
  siteName: '万物如何运转',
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
  const problem = findProblem(path);
  const load = topic?.load ?? problem?.load;
  const Page = useMemo(() => (load ? lazy(load as () => Promise<{ default: ComponentType }>) : null), [load]);

  useEffect(() => {
    if (path === '/') {
      applyPageMeta(HUB_META);
      return;
    }
    if (problem) {
      applyPageMeta({
        title: problem.pageTitle,
        description: problem.description,
        path: `/algorithms/${problem.slug}`,
        siteName: problem.title,
      });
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
      title: '没有这篇 | 万物如何运转',
      description: HUB_META.description,
      path,
      siteName: '万物如何运转',
    });
  }, [path, topic, problem]);

  const missing = path !== '/' && !topic && !problem;

  return (
    <div onClick={onInternalClick}>
      {path === '/' && <Hub />}
      {Page && (topic || problem) && (
        <Suspense
          fallback={
            <p className="route-fallback mono" role="status">
              正在载入课题…
            </p>
          }
        >
          <Page />
        </Suspense>
      )}
      {missing && (
        <main className="hub-main">
          <div className="card">
            <h1 className="mono">没有这个课题</h1>
            <p className="muted">回到首页看看已经写好的内容。</p>
            <p>
              <a className="btn primary" href="/">
                返回首页
              </a>
            </p>
          </div>
        </main>
      )}
    </div>
  );
}
