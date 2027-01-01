# 万物如何运转 · How things work

`https://learn.hewitt99.cn/` 是交互教程的首页。按分类列出已经写好的课题，并提供搜索。每个课题是独立路由上的中文教程，带「试一试」练习。

当前课题：

- [`/bundling`](https://learn.hewitt99.cn/bundling) 前端打包与性能
- [`/react-fiber`](https://learn.hewitt99.cn/react-fiber) React Fiber
- [`/algorithms`](https://learn.hewitt99.cn/algorithms) 算法
- [`/algorithms/reverse-words`](https://learn.hewitt99.cn/algorithms/reverse-words) 151. 反转字符串中的单词

练习都在浏览器里模拟，数字是示意数据。

## Run locally

Requires Node.js 20.19+ or 22.12+.

```bash
npm install
npm run dev
```

Open the URL Vite prints (by default http://localhost:5173). Direct visits to a topic path such as `/bundling` work in Vite because the app is a single-page fallback.

## Build

```bash
npm run build
npm run preview
```

`npm run build` type-checks the project and writes a static site to `dist/`. `npm run preview` serves that build locally.

On Vercel, `vercel.json` rewrites unknown paths to `index.html`, so refreshing `/bundling` still loads the app.

## Project layout

- `index.html` holds the default hub metadata. Each route then updates title and canonical URL.
- `src/topics.ts` is the topic registry: slug, title, summary, category, tags, and a lazy-loaded page.
- `src/Hub.tsx` is the Chinese hub: intro, search, and category filter.
- `src/topics/bundling/Page.tsx` is the bundling tutorial shell.
- `src/lessons/` has one file per bundling lesson.
- `src/topics/react-fiber/` is the React Fiber tutorial and its lessons.
- `src/algorithms/registry.ts` lists algorithm problems. Add a problem there plus a lazy page.
- `src/algorithms/Page.tsx` is the algorithms module index.
- `src/algorithms/reverse-words/` is LeetCode 151.
- `src/ui.tsx` contains the shared lesson layout, code panel, controls, diagram helpers, and the in-flow breadcrumb trail.
- `src/styles.css` defines the theme and responsive layout.

## Add a new topic

1. Add the category to `CATEGORIES` in `src/topics.ts` if it is new. The hub only shows categories that already have a topic.
2. Create a page module that default-exports the topic UI, for example `src/topics/<slug>/Page.tsx`. Reuse `Lesson`, `Tiles`, `Code`, and the dark theme in `src/ui.tsx` / `src/styles.css`. Put a link back to `/`.
3. Append one object to `TOPICS`:

```ts
{
  slug: 'example',
  title: '课题标题',
  summary: '一两句摘要。',
  category: 'tech',
  tags: ['tag'],
  pageTitle: '课题标题 | Example',
  description: '给搜索引擎和分享卡片用的说明。',
  load: () => import('./topics/example/Page'),
}
```

The route is `/<slug>`. Do not add a topic to the registry until its page exists.

## Add a new algorithm problem

1. Create `src/algorithms/<slug>/Page.tsx` that default-exports the problem UI.
2. Append one object to `PROBLEMS` in `src/algorithms/registry.ts`.
3. The route is `/algorithms/<slug>`. The module index at `/algorithms` reads that registry.

## Bundling lessons

1. Bundle: pile features into one file and watch first-load time.
2. Module Graph: rewrite imports and see unreachable or circular dependencies.
3. Chunks: compare chunking strategies.
4. Code Splitting: switch parts of the app to `import()`.
5. Tree Shaking: pick used exports and change module format.
6. Content Hash: deploy changes and inspect the browser cache.
7. Loading: try defer, async, module, preload, and lazy routes.
8. Measuring: apply optimizations and read the report.
9. The Full Picture: assemble the whole pipeline.

## React Fiber lessons

1. Problem: the old stack reconciler blocked the main thread.
2. Fiber node: `child`, `sibling`, and `return`.
3. Work loop: begin, complete, and walk the linked tree.
4. Double buffering: `current` and `workInProgress`.
5. Render vs commit.
6. Time slicing and yielding.
7. Lanes and priorities.
8. Reconciliation and keys.
9. Hooks linked list, then the full picture.

## Algorithms

1. `/algorithms` lists problems from `src/algorithms/registry.ts`.
2. LeetCode 151: problem and edges, split/reverse/join, in-place reverse, complexity.
