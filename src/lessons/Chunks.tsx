import { useState } from 'react';
import { Boxes, Hammer, Layers3 } from 'lucide-react';
import { Code, Segmented, Stat, Tiles, Toggle, fmtKB, tone, type Accent, type LessonDef } from '../ui';

type Mod = { id: string; kb: number; kind: 'vendor' | 'app' | 'runtime'; used: string[] };
const MODS: Mod[] = [
  { id: 'runtime', kb: 6, kind: 'runtime', used: ['home', 'admin'] },
  { id: 'react', kb: 135, kind: 'vendor', used: ['home', 'admin'] },
  { id: 'router', kb: 30, kind: 'vendor', used: ['home', 'admin'] },
  { id: 'ui-kit', kb: 40, kind: 'app', used: ['home', 'admin'] },
  { id: 'home', kb: 50, kind: 'app', used: ['home'] },
  { id: 'admin', kb: 70, kind: 'app', used: ['admin'] },
  { id: 'charts', kb: 200, kind: 'vendor', used: ['admin'] },
];

const STRATEGIES = ['multi-entry', 'single-file', 'split'] as const;
type Strategy = (typeof STRATEGIES)[number];

type Chunk = { name: string; mods: Mod[]; accent: Accent };

function Widget() {
  const [mode, setMode] = useState<Strategy>('multi-entry');
  const [vendor, setVendor] = useState(true);
  const [common, setCommon] = useState(true);
  const [runtime, setRuntime] = useState(false);
  const [page, setPage] = useState<'home' | 'admin'>('home');

  const shared = (m: Mod) => m.used.length > 1;
  let chunks: Chunk[];
  let config: string;

  if (mode === 'multi-entry') {
    chunks = (['home', 'admin'] as const).map((e) => ({
      name: `${e}.js`,
      accent: e === 'home' ? 'cyan' : 'violet',
      mods: MODS.filter((m) => m.used.includes(e)),
    }));
    config = `export default {\n  entry: { home: './home.js', admin: './admin.js' },\n  output: { filename: '[name].js' },\n  // 没有 splitChunks：共享模块被复制两份\n};`;
  } else if (mode === 'single-file') {
    chunks = [{ name: 'app.js', accent: 'amber', mods: MODS }];
    config = `export default {\n  entry: { app: { import: ['./home.js', './admin.js'] } },\n  output: { filename: '[name].js' },\n  // 每个页面都要下载全部代码\n};`;
  } else {
    const v = vendor ? MODS.filter((m) => m.kind === 'vendor' && shared(m)) : [];
    const r = runtime ? MODS.filter((m) => m.kind === 'runtime') : [];
    const c = common ? MODS.filter((m) => shared(m) && !v.includes(m) && !r.includes(m)) : [];
    const taken = new Set([...v, ...r, ...c]);
    chunks = [
      ...(r.length ? [{ name: 'runtime.js', accent: 'amber' as Accent, mods: r }] : []),
      ...(v.length ? [{ name: 'vendors.js', accent: 'mint' as Accent, mods: v }] : []),
      ...(c.length ? [{ name: 'common.js', accent: 'mint' as Accent, mods: c }] : []),
      ...(['home', 'admin'] as const).map((e) => ({
        name: `${e}.js`,
        accent: (e === 'home' ? 'cyan' : 'violet') as Accent,
        mods: MODS.filter((m) => m.used.includes(e) && !taken.has(m)),
      })),
    ];
    config = [
      'export default {',
      "  entry: { home: './home.js', admin: './admin.js' },",
      '  optimization: {',
      `    runtimeChunk: ${runtime ? "'single'" : 'false'},`,
      '    splitChunks: {',
      "      chunks: 'all',",
      '      cacheGroups: {',
      `        vendors: ${vendor ? "{ test: /node_modules/, minChunks: 2, name: 'vendors' }" : 'false'},`,
      `        common: ${common ? "{ minChunks: 2, name: 'common' }" : 'false'},`,
      '      },',
      '    },',
      '  },',
      '};',
    ].join('\n');
  }

  const size = (c: Chunk) => c.mods.reduce((s, m) => s + m.kb, 0);
  const needed = chunks.filter((c) => mode === 'single-file' || c.name === `${page}.js` || !['home.js', 'admin.js'].includes(c.name));
  const pageKb = needed.reduce((s, c) => s + size(c), 0);
  const totalKb = chunks.reduce((s, c) => s + size(c), 0);
  const ideal = MODS.reduce((s, m) => s + m.kb, 0);
  const dup = totalKb - ideal;

  return (
    <>
      <Segmented label="Strategy" value={mode} options={STRATEGIES} onChange={setMode} />
      {mode === 'split' && (
        <div className="control">
          <span className="control-label mono">Extract</span>
          <div className="chips">
            <Toggle on={vendor} onClick={() => setVendor(!vendor)}>vendors</Toggle>
            <Toggle on={common} onClick={() => setCommon(!common)}>common</Toggle>
            <Toggle on={runtime} accent="amber" onClick={() => setRuntime(!runtime)}>runtime</Toggle>
          </div>
        </div>
      )}
      <Segmented label="Open page" value={page} options={['home', 'admin'] as const} onChange={setPage} accent="violet" />
      <div className="chunks">
        {chunks.map((c) => {
          const loaded = needed.includes(c);
          return (
            <div key={c.name} className={`chunk tint ${loaded ? '' : 'idle'}`} style={tone(c.accent)} data-testid="chunk">
              <div className="chunk-head mono">
                <Boxes size={15} aria-hidden />
                <span className="accent-text">{c.name}</span>
                <small>{fmtKB(size(c))}</small>
              </div>
              <div className="chunk-mods">
                {c.mods.map((m) => (
                  <span key={m.id} className={`mod mono ${m.kind}`}>
                    {m.id}
                  </span>
                ))}
              </div>
              <div className="small muted mono">{loaded ? '✓ loaded' : '— not requested'}</div>
            </div>
          );
        })}
      </div>
      <Code title="webpack.config.js" code={config} />
      <div className="grid cols-3 stats">
        <Stat label={`${page} requests`} value={needed.length} accent="cyan" />
        <Stat label={`${page} bytes`} value={fmtKB(pageKb)} accent={pageKb > 400 && page === 'home' ? 'amber' : 'mint'} />
        <Stat label="duplicated" value={fmtKB(dup)} accent={dup ? 'coral' : 'mint'} />
      </div>
    </>
  );
}

export const chunks: LessonDef = {
  id: 'chunks',
  title: '把模块打包成',
  keyword: 'Chunks',
  accent: 'mint',
  summary: 'Bundler 把一组模块合并成一个输出文件，这个文件就叫 chunk。怎么分组，决定了重复、冗余和缓存的命运。',
  concept: (
    <Tiles
      items={[
        { icon: Layers3, label: 'Chunk', text: '一起加载的模块集合。一个 entry 至少一个 initial chunk。', accent: 'mint' },
        { icon: Boxes, label: 'Vendor Chunk', text: '把 node_modules 里的第三方库单独拆出，长期复用。', accent: 'cyan' },
        { icon: Hammer, label: 'Runtime', text: '一小段加载其余 chunk 的引导代码。', accent: 'amber' },
      ]}
    />
  ),
  widgetTitle: '选择 Chunk 策略',
  Widget,
  takeaway: {
    lead: 'Why this matters',
    text: '理想的分组让每个页面只带自己需要的代码，同时让共享代码只存在一份、能被缓存。chunk 也别拆得太碎，每个请求都有开销。',
  },
};
