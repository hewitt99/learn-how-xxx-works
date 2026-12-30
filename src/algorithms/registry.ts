import type { ComponentType } from 'react';

export type AlgoProblem = {
  slug: string;
  id: string;
  title: string;
  summary: string;
  difficulty: 'Easy' | 'Medium' | 'Hard';
  tags: string[];
  pageTitle: string;
  description: string;
  load: () => Promise<{ default: ComponentType }>;
};

/** Add a problem here and a lazy page. The module index lists this array. */
export const PROBLEMS: AlgoProblem[] = [
  {
    slug: 'reverse-words',
    id: '151',
    title: '反转字符串中的单词',
    summary: 'LeetCode 151. 去掉多余空格，再把单词顺序反过来。对照拆分拼接和原地 O(1) 做法。',
    difficulty: 'Medium',
    tags: ['string', 'two pointers', 'in-place'],
    pageTitle: '151. 反转字符串中的单词 | Reverse Words in a String',
    description: '讲清 LeetCode 151 的题意和边界，并用分步演示展示 split/reverse/join 与原地反转。',
    load: () => import('./reverse-words/Page'),
  },
];

export function problemPath(slug: string): string {
  return `/algorithms/${slug}`;
}

export function findProblem(pathname: string): AlgoProblem | undefined {
  const prefix = '/algorithms/';
  if (!pathname.startsWith(prefix)) return undefined;
  const slug = pathname.slice(prefix.length);
  if (!slug || slug.includes('/')) return undefined;
  return PROBLEMS.find((p) => p.slug === slug);
}
