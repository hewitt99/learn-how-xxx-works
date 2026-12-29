# 前端打包与性能 · Bundling & Performance

A single-page, interactive Chinese tutorial on frontend bundling and performance. Nine lessons take the reader from one oversized bundle to the full build-and-load pipeline, and each lesson has a small "试一试" simulation.

The simulations run entirely in the browser. Their sizes and timings are illustrative, and no real bundler is involved.

## Run locally

Requires Node.js 20.19+ or 22.12+.

```bash
npm install
npm run dev
```

Open the URL Vite prints (by default http://localhost:5173).

## Build

```bash
npm run build
npm run preview
```

`npm run build` type-checks the project and writes a static site to `dist/`. `npm run preview` serves that build locally.

## Project layout

- `index.html` holds the page metadata, including the canonical URL `https://learn.hewitt99.cn/`.
- `src/App.tsx` contains the hero, the lesson order, and the footer.
- `src/ui.tsx` contains the shared lesson layout, code panel, controls, and diagram helpers.
- `src/lessons/` has one file per lesson with its copy and widget.
- `src/styles.css` defines the theme and responsive layout.

## Lessons

1. Bundle: pile features into one file and watch first-load time.
2. Module Graph: rewrite imports and see unreachable or circular dependencies.
3. Chunks: compare chunking strategies.
4. Code Splitting: switch parts of the app to `import()`.
5. Tree Shaking: pick used exports and change module format.
6. Content Hash: deploy changes and inspect the browser cache.
7. Loading: try defer, async, module, preload, and lazy routes.
8. Measuring: apply optimizations and read the report.
9. The Full Picture: assemble the whole pipeline.
