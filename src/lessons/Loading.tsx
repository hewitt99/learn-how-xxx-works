import { useState } from 'react';
import { FastForward, FileClock, Route, Zap } from 'lucide-react';
import { Code, Segmented, Stat, Tiles, Toggle, Waterfall, fmtMs, type Bar, type CodeLine, type LessonDef } from '../ui';

const MODES = ['blocking', 'defer', 'async', 'module'] as const;
type Mode = (typeof MODES)[number];

const DESC: Record<Mode, string> = {
  blocking: '普通 script 会暂停 HTML 解析，下载并执行完才继续。',
  defer: '并行下载，等 HTML 解析完成后按顺序执行。',
  async: '并行下载，一到就立即执行，执行顺序不保证。',
  module: 'type="module" 默认行为类似 defer，会先加载静态依赖。',
};

function simulate(mode: Mode, preload: boolean, lazyRoute: boolean) {
  const html = 150;
  const scriptTime = lazyRoute ? 300 : 900;
  const depTime = 500;
  const bars: Bar[] = [{ name: 'index.html', start: 0, dur: html, accent: 'gray' }];
  const scriptStart = 200;
  const ready = scriptStart + scriptTime;
  let domReady = html + 450;
  let execStart: number;

  if (mode === 'blocking') {
    execStart = ready;
    domReady = execStart + 200 + 400;
    bars.push({ name: 'HTML parse', start: html, dur: 50, accent: 'amber', note: 'paused' });
    bars.push({ name: 'app.js', start: scriptStart, dur: scriptTime, accent: 'cyan' });
    bars.push({ name: 'execute', start: execStart, dur: 200, accent: 'coral' });
    bars.push({ name: 'parse resume', start: execStart + 200, dur: 400, accent: 'amber' });
  } else {
    const depFound = preload ? html : ready;
    execStart = mode === 'async' ? ready : Math.max(ready, domReady);
    if (mode === 'module') execStart = Math.max(execStart, depFound + depTime);
    if (mode === 'async' && execStart < domReady) domReady += 200;
    bars.push({ name: 'HTML parse', start: html, dur: domReady - html, accent: 'amber' });
    bars.push({ name: 'app.js', start: scriptStart, dur: scriptTime, accent: 'cyan' });
    bars.push({ name: 'execute', start: execStart, dur: 200, accent: 'coral' });
  }

  const execEnd = execStart + 200;
  const depStart = preload ? html : mode === 'module' ? ready : execEnd;
  bars.push({ name: 'vendor.js', start: depStart, dur: depTime, accent: preload ? 'mint' : 'violet' });
  let interactive = execEnd;
  if (mode !== 'module') {
    const v = Math.max(depStart + depTime, execEnd);
    bars.push({ name: 'run vendor', start: v, dur: 120, accent: 'coral' });
    interactive = Math.max(v + 120, domReady);
  }
  if (lazyRoute) bars.push({ name: 'settings.js', start: interactive + 300, dur: 600, accent: 'gray', note: 'later' });
  return { bars, interactive, domReady };
}

const SCALE = Math.max(
  ...MODES.flatMap((m) => [false, true].flatMap((p) => [false, true].map((l) => Math.max(...simulate(m, p, l).bars.map((b) => b.start + b.dur))))),
);

function Widget() {
  const [mode, setMode] = useState<Mode>('blocking');
  const [preload, setPreload] = useState(false);
  const [lazyRoute, setLazyRoute] = useState(false);
  const { bars, interactive, domReady } = simulate(mode, preload, lazyRoute);
  const attr = mode === 'blocking' ? '' : mode === 'module' ? ' type="module"' : ` ${mode}`;
  const lines: CodeLine[] = [
    { text: '<head>' },
    preload
      ? { text: `  <link rel="${mode === 'module' ? 'modulepreload' : 'preload'}"${mode === 'module' ? '' : ' as="script"'} href="/vendor.js">`, mark: 'mint' }
      : { text: '  <!-- vendor.js 要等 app.js 执行/解析后才被发现 -->' },
    { text: `  <script${attr} src="/app.js"></script>`, mark: mode === 'blocking' ? 'coral' : 'cyan' },
    { text: '</head>' },
    { text: '' },
    { text: '// app.js' },
    { text: mode === 'module' ? "import './vendor.js';" : "loadScript('/vendor.js');" },
    { text: '' },
    { text: '// router.js' },
    lazyRoute
      ? { text: "settings: () => import('./Settings')", mark: 'mint' }
      : { text: "import Settings from './Settings'; // 打进 app.js", mark: 'amber' },
  ];

  return (
    <>
      <Segmented label="script" value={mode} options={MODES} onChange={setMode} />
      <p className="small muted">{DESC[mode]}</p>
      <div className="chips">
        <Toggle on={preload} onClick={() => setPreload(!preload)}>preload vendor.js</Toggle>
        <Toggle on={lazyRoute} accent="violet" onClick={() => setLazyRoute(!lazyRoute)}>lazy routes</Toggle>
      </div>
      <Code title="index.html" lines={lines} />
      <Waterfall bars={bars} scale={SCALE} marker={{ at: interactive, label: 'interactive' }} />
      <div className="grid cols-3 stats">
        <Stat label="DOM ready" value={fmtMs(domReady)} accent="amber" />
        <Stat label="interactive" value={fmtMs(interactive)} accent={interactive < 1500 ? 'mint' : 'coral'} />
        <Stat label="app.js weight" value={lazyRoute ? '400 KB' : '1200 KB'} accent={lazyRoute ? 'violet' : 'amber'} />
      </div>
    </>
  );
}

export const loading: LessonDef = {
  id: 'loading',
  title: '安排加载顺序：',
  keyword: 'Loading',
  accent: 'cyan',
  summary: '同样大小的代码，加载的时机和优先级不同，用户看到页面的时间也会差很多。',
  concept: (
    <Tiles
      items={[
        { icon: FileClock, label: 'defer', text: '不阻塞解析，按顺序在 DOM 就绪后执行。', accent: 'mint' },
        { icon: Zap, label: 'async', text: '下载完立刻执行，适合独立的第三方脚本。', accent: 'amber' },
        { icon: FastForward, label: 'preload', text: '提前告诉浏览器一个马上要用的关键资源。', accent: 'cyan' },
        { icon: Route, label: 'lazy routes', text: '路由级 code splitting，进入页面时再加载。', accent: 'violet' },
      ]}
    />
  ),
  widgetTitle: '调整 Loading Strategy',
  Widget,
  takeaway: {
    lead: 'Key insight',
    accent: 'cyan',
    text: '主应用脚本优先用 defer 或 module；preload 只留给真正关键且发现得晚的资源；lazy routes 可以配合 prefetch 在空闲时提前取下一页。',
  },
};
