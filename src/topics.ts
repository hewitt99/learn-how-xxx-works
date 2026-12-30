import type { ComponentType } from 'react';

export type Category = {
  id: string;
  label: string;
};

/** Add a category here; the hub only shows categories that already have a topic. */
export const CATEGORIES: Category[] = [
  { id: 'tech', label: '技术' },
  { id: 'algo', label: '算法' },
  { id: 'life', label: '生活' },
  { id: 'knowledge', label: '常识' },
  { id: 'history', label: '历史' },
  { id: 'psych', label: '心理' },
];

export type Topic = {
  slug: string;
  title: string;
  summary: string;
  category: string;
  tags: string[];
  pageTitle: string;
  description: string;
  load: () => Promise<{ default: ComponentType }>;
};

/** One entry plus a lazy page is enough to publish a new topic. */
export const TOPICS: Topic[] = [
  {
    slug: 'bundling',
    title: '前端打包与性能',
    summary: '从一个过大的 bundle 出发，动手拆解模块图、代码分割、Tree Shaking、缓存和加载策略。',
    category: 'tech',
    tags: ['bundling', 'performance', 'vite', 'webpack'],
    pageTitle: '前端打包与性能 | Bundling & Performance',
    description: '从一个过大的 bundle 出发，通过交互式小实验理解 module graph、chunk、code splitting、tree shaking、缓存、加载策略与性能测量。',
    load: () => import('./topics/bundling/Page'),
  },
  {
    slug: 'react-fiber',
    title: 'React Fiber',
    summary: '从会堵住主线程的递归协调出发，拆开 Fiber 链表、工作循环、双缓冲、时间切片和 lanes。',
    category: 'tech',
    tags: ['react', 'fiber', 'reconciler', 'hooks'],
    pageTitle: 'React Fiber | Reconciler Internals',
    description: '用交互式小实验理解 React Fiber：工作循环、双缓冲、render/commit、时间切片、lanes、keys 与 Hooks 链表。',
    load: () => import('./topics/react-fiber/Page'),
  },
  {
    slug: 'algorithms',
    title: '算法',
    summary: '一道题拆开看：先讲题意和边界，再用分步演示把解法走一遍。',
    category: 'algo',
    tags: ['algorithm', 'leetcode', 'string'],
    pageTitle: '算法 | Algorithms',
    description: '算法模块入口。当前第一题是 LeetCode 151 反转字符串中的单词。',
    load: () => import('./algorithms/Page'),
  },
];

export function categoryLabel(id: string): string {
  return CATEGORIES.find((c) => c.id === id)?.label ?? id;
}

export function topicPath(slug: string): string {
  return `/${slug}`;
}

export function findTopic(pathname: string): Topic | undefined {
  const slug = pathname.replace(/\/+$/, '').replace(/^\//, '');
  if (!slug) return undefined;
  return TOPICS.find((t) => t.slug === slug);
}
