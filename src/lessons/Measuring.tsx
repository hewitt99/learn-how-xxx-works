import { useState } from 'react';
import { Activity, Gauge, ScanSearch, Waves } from 'lucide-react';
import { Code, Meter, Segmented, Stat, Tiles, Toggle, Waterfall, fmtKB, fmtMs, toggleIn, tone, type Accent, type Bar, type LessonDef } from '../ui';

const FIXES: { id: string; kb: number; accent: Accent }[] = [
  { id: 'lodash-es', kb: 70, accent: 'mint' },
  { id: 'tree-shake', kb: 90, accent: 'cyan' },
  { id: 'lazy charts', kb: 310, accent: 'violet' },
  { id: 'drop moment', kb: 160, accent: 'amber' },
];

const PARTS = [
  { id: 'app', kb: 160, accent: 'mint' as Accent },
  { id: 'react-dom', kb: 130, accent: 'cyan' as Accent },
  { id: 'lodash', kb: 90, accent: 'amber' as Accent, fix: 'lodash-es', after: 20 },
  { id: 'unused utils', kb: 100, accent: 'gray' as Accent, fix: 'tree-shake', after: 10 },
  { id: 'charts', kb: 310, accent: 'violet' as Accent, fix: 'lazy charts', after: 0 },
  { id: 'moment', kb: 170, accent: 'coral' as Accent, fix: 'drop moment', after: 10 },
];

const VIEWS = ['bundle', 'waterfall', 'coverage'] as const;
const BUDGET = 450;

function Widget() {
  const [fixes, setFixes] = useState<string[]>([]);
  const [gzip, setGzip] = useState(false);
  const [view, setView] = useState<(typeof VIEWS)[number]>('bundle');

  const parts = PARTS.map((p) => ({ ...p, kb: p.fix && fixes.includes(p.fix) ? p.after! : p.kb })).filter((p) => p.kb > 0);
  const raw = parts.reduce((s, p) => s + p.kb, 0);
  const transfer = gzip ? raw * 0.33 : raw;
  const dl = transfer * 1.6 + 80;
  const cpu = raw * 0.9;
  const lcp = 200 + dl + cpu;
  const tbt = Math.max(0, cpu - 150);
  const budgetOk = raw <= BUDGET;

  const bars: Bar[] = [
    { name: '/', start: 0, dur: 200, accent: 'gray' },
    { name: 'app.css', start: 200, dur: 120, accent: 'amber' },
    { name: 'main.js', start: 200, dur: dl, accent: 'cyan' },
    { name: 'JS task', start: 200 + dl, dur: cpu, accent: 'coral' },
    ...(fixes.includes('lazy charts') ? [{ name: 'charts.js', start: lcp + 500, dur: (gzip ? 100 : 310) * 1.6, accent: 'violet' as Accent, note: 'on demand' }] : []),
  ];

  const UNUSED_RATIO: Record<string, number> = { app: 0.15, 'react-dom': 0.3, lodash: 0.5, 'unused utils': 1, charts: 0.9, moment: 0.8 };
  const unused = parts.reduce((s, p) => s + p.kb * (p.fix && fixes.includes(p.fix) ? 0.1 : UNUSED_RATIO[p.id]), 0);
  const coverage = Math.min(95, (unused / raw) * 100);

  const snippet = {
    bundle: `import { visualizer } from 'rollup-plugin-visualizer';\nexport default {\n  plugins: [visualizer({ gzipSize: ${gzip} })],\n};\n\n// main.js  parsed ${fmtKB(raw)} · transfer ${fmtKB(transfer)}\n// budget   ${fmtKB(BUDGET)} → ${budgetOk ? 'PASS' : 'OVER'}`,
    waterfall: `new PerformanceObserver((list) => {\n  const lcp = list.getEntries().at(-1);\n  report('LCP', lcp.startTime); // ${Math.round(lcp)}ms\n}).observe({ type: 'largest-contentful-paint', buffered: true });`,
    coverage: `// Chrome DevTools → Coverage\nperformance.getEntriesByType('resource')\n  .filter((e) => e.initiatorType === 'script');\n\n// unused ≈ ${Math.round(coverage)}% of main.js`,
  }[view];

  return (
    <>
      <div className="control">
        <span className="control-label mono">Optimizations</span>
        <div className="chips">
          {FIXES.map((f) => (
            <Toggle key={f.id} on={fixes.includes(f.id)} accent={f.accent} onClick={() => setFixes(toggleIn(fixes, f.id))}>
              {f.id} <small>-{f.kb}KB</small>
            </Toggle>
          ))}
          <Toggle on={gzip} onClick={() => setGzip(!gzip)}>gzip</Toggle>
        </div>
      </div>
      <Segmented label="Tool" value={view} options={VIEWS} onChange={setView} />
      {view === 'bundle' && (
        <div className="treemap" data-testid="treemap">
          {parts.map((p) => (
            <div key={p.id} className="tm tint mono" style={tone(p.accent, { flexGrow: p.kb, flexBasis: `${p.kb / 2.2}px` })}>
              <strong className="accent-text">{p.id}</strong>
              <span>{fmtKB(gzip ? p.kb * 0.33 : p.kb)}</span>
            </div>
          ))}
        </div>
      )}
      {view === 'waterfall' && <Waterfall bars={bars} scale={3000} marker={{ at: lcp, label: 'LCP' }} />}
      {view === 'coverage' && (
        <div className="stack">
          <div className="stack-bar">
            <div className="seg" style={tone('mint', { flexGrow: 100 - coverage })}><span>{Math.round(100 - coverage)}% used</span></div>
            <div className="seg" style={tone('coral', { flexGrow: coverage })}><span>{Math.round(coverage)}% unused</span></div>
          </div>
          <p className="small muted">Coverage 显示哪些代码在这次加载中根本没有执行。</p>
        </div>
      )}
      <div className="stack">
        <span className="mono small muted">Performance budget · {fmtKB(raw)} / {fmtKB(BUDGET)} parsed</span>
        <Meter value={raw} max={1000} accent={budgetOk ? 'mint' : 'coral'} budget={BUDGET} />
      </div>
      <Code title="measure" code={snippet} />
      <div className="grid cols-4 stats">
        <Stat label="parsed" value={fmtKB(raw)} accent={budgetOk ? 'mint' : 'coral'} />
        <Stat label="transfer" value={fmtKB(transfer)} accent="cyan" />
        <Stat label="LCP" value={fmtMs(lcp)} accent={lcp < 1200 ? 'mint' : 'amber'} />
        <Stat label="TBT" value={fmtMs(tbt)} accent={tbt < 300 ? 'mint' : 'coral'} />
      </div>
    </>
  );
}

export const measuring: LessonDef = {
  id: 'measuring',
  title: '先测量再优化：',
  keyword: 'Measuring',
  accent: 'coral',
  summary: '猜测哪段代码拖慢了页面往往不准。用工具看清体积、请求时序和实际执行情况，再动手。',
  concept: (
    <Tiles
      items={[
        { icon: ScanSearch, label: 'Bundle Analyzer', text: '用面积图找出体积最大的模块和重复依赖。', accent: 'violet' },
        { icon: Waves, label: 'Waterfall', text: '看请求是并行还是串行，找出关键路径。', accent: 'cyan' },
        { icon: Activity, label: 'Core Web Vitals', text: 'LCP、INP、CLS 反映真实用户的体验。', accent: 'mint' },
        { icon: Gauge, label: 'Budget', text: '在 CI 里设上限，防止体积悄悄回涨。', accent: 'amber' },
      ]}
    />
  ),
  widgetTitle: '跑一遍 Performance Report',
  Widget,
  takeaway: {
    lead: 'Important',
    accent: 'coral',
    text: 'gzip / brotli 只缩短传输时间，浏览器仍然要解析完整的代码。建立基线、设定 budget，用数据验证每一次改动。',
  },
};
