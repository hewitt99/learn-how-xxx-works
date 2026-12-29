import { useState } from 'react';
import { Clock, Cpu, Download, PackageX } from 'lucide-react';
import { Code, Segmented, Stat, Tiles, Toggle, fmtKB, fmtMs, toggleIn, tone, type LessonDef } from '../ui';

const FEATURES = [
  { id: 'Home', kb: 80, first: true, lib: ['react', 'react-dom'], libKb: 140 },
  { id: 'Dashboard', kb: 120, first: false, lib: ['echarts'], libKb: 980 },
  { id: 'Editor', kb: 90, first: false, lib: ['monaco-editor'], libKb: 1600 },
  { id: 'Reports', kb: 70, first: false, lib: ['dayjs', 'xlsx'], libKb: 420 },
  { id: 'Map', kb: 60, first: false, lib: ['mapbox-gl'], libKb: 800 },
];

const NETWORKS = { '3G': 120, '4G': 900, WiFi: 3000 } as const; // KB/s
type Net = keyof typeof NETWORKS;

function Widget() {
  const [on, setOn] = useState<string[]>(['Home', 'Dashboard', 'Editor']);
  const [net, setNet] = useState<Net>('4G');
  const active = FEATURES.filter((f) => on.includes(f.id));
  const total = active.reduce((s, f) => s + f.kb + f.libKb, 0);
  const used = active.filter((f) => f.first).reduce((s, f) => s + f.kb + f.libKb, 0);
  const download = (total / NETWORKS[net]) * 1000 + 150;
  const execute = total * 0.45;
  const wait = download + execute;
  const health = wait < 1500 ? 'mint' : wait < 4000 ? 'amber' : 'coral';

  const code = [
    ...active.flatMap((f) => f.lib.map((l) => `import * as ${l.replace(/-(\w)/g, (_, c: string) => c.toUpperCase())} from '${l}';`)),
    '',
    ...active.map((f) => `import ${f.id} from './pages/${f.id}';`),
    '',
    `// bundle.js → ${fmtKB(total)}`,
  ].join('\n');

  return (
    <>
      <div className="control">
        <span className="control-label mono">Features</span>
        <div className="chips">
          {FEATURES.map((f) => (
            <Toggle
              key={f.id}
              on={on.includes(f.id)}
              disabled={f.first}
              accent={f.first ? 'mint' : 'coral'}
              onClick={() => setOn(toggleIn(on, f.id))}
            >
              {f.id} <small>{fmtKB(f.kb + f.libKb)}</small>
            </Toggle>
          ))}
        </div>
      </div>
      <Segmented label="Network" value={net} options={Object.keys(NETWORKS) as Net[]} onChange={setNet} />

      <div className="split">
        <div className="browser">
          <div className="browser-bar mono">
            <span>https://shop.example/</span>
          </div>
          <div className="browser-body">
            <div className="spinner" style={tone(health)} />
            <p className="mono accent-text" style={tone(health)}>
              Loading bundle.js…
            </p>
            <p className="muted small">白屏约 {fmtMs(wait)}，用户才能看到 Home。</p>
            <div className="stack-bar" aria-label="bundle 组成">
              {active.map((f) => (
                <div key={f.id} title={f.id} className="seg" style={tone(f.first ? 'mint' : 'coral', { flexGrow: f.kb + f.libKb })}>
                  {f.kb + f.libKb > total * 0.18 ? <span>{f.id}</span> : ''}
                </div>
              ))}
            </div>
            <p className="legend small">
              <span className="mint-text">■ 首屏用到</span> <span className="coral-text">■ 首屏用不到</span>
            </p>
          </div>
        </div>
        <Code title="main.js" code={code} />
      </div>
      <div className="grid cols-4 stats">
        <Stat label="bundle" value={fmtKB(total)} accent={total > 1000 ? 'coral' : 'mint'} />
        <Stat label="unused" value={`${Math.round(((total - used) / total) * 100)}%`} accent={used === total ? 'mint' : 'amber'} />
        <Stat label="download" value={fmtMs(download)} accent="cyan" />
        <Stat label="first load" value={fmtMs(wait)} accent={health} />
      </div>
    </>
  );
}

export const problem: LessonDef = {
  id: 'problem',
  title: '一个巨大的',
  keyword: 'Bundle',
  accent: 'coral',
  summary: '功能越加越多，所有代码却被打进同一个文件。用户只想看首页，却要先下载整个应用。',
  concept: (
    <Tiles
      items={[
        { icon: Download, label: 'Download', text: '字节越多，网络传输越久，弱网下尤其明显。', accent: 'coral' },
        { icon: Cpu, label: 'Parse & Execute', text: '下载完还要解析、编译和执行，主线程会被占住。', accent: 'amber' },
        { icon: PackageX, label: 'Unused Code', text: '其他页面和未使用的工具函数也跟着一起到达。', accent: 'violet' },
        { icon: Clock, label: 'Slow First Load', text: '最终表现为更晚的 FCP / LCP 和更迟钝的交互。', accent: 'cyan' },
      ]}
    />
  ),
  widgetTitle: '给 Bundle 加功能',
  Widget,
  takeaway: {
    lead: 'Problem',
    accent: 'coral',
    text: '首屏速度取决于用户此刻必须拿到并执行的代码量。少发一点、晚发一点、缓存起来，就是后面所有优化的方向。',
  },
};
