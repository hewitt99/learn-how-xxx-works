import { useState } from 'react';
import { Boxes, Fingerprint, Gauge, Globe, Network, Rocket, Scissors, Sprout, type LucideIcon } from 'lucide-react';
import { Analogy, Code, Stat, Toggle, fmtKB, fmtMs, toggleIn, tone, type Accent, type LessonDef } from '../ui';

type Stage = { id: string; icon: LucideIcon; accent: Accent; desc: string; off: string; on: string; toggle?: boolean };
const STAGES: Stage[] = [
  { id: 'Module Graph', icon: Network, accent: 'cyan', desc: '从 entry 解析全部依赖。', off: "entry: './src/main.js'", on: '' },
  { id: 'Tree Shaking', icon: Sprout, accent: 'mint', desc: '删除未使用的 ESM 导出。', off: 'mode: "development"', on: 'mode: "production" // usedExports + minimize', toggle: true },
  { id: 'Code Splitting', icon: Scissors, accent: 'violet', desc: '路由和大组件切成 async chunk。', off: "import Settings from './Settings'", on: "const Settings = lazy(() => import('./Settings'))", toggle: true },
  { id: 'Chunks', icon: Boxes, accent: 'amber', desc: '抽出共享的 vendor chunk。', off: "output: 'bundle.js'", on: "splitChunks: { chunks: 'all' }", toggle: true },
  { id: 'Content Hash', icon: Fingerprint, accent: 'amber', desc: '文件名带内容指纹，配合长期缓存。', off: "filename: '[name].js'", on: "filename: '[name].[contenthash].js'", toggle: true },
  { id: 'Loading', icon: Rocket, accent: 'cyan', desc: 'defer / module 加载，预加载关键资源。', off: '<script src="/app.js"></script>', on: '<script type="module" src="/app.js"></script>', toggle: true },
  { id: 'Measuring', icon: Gauge, accent: 'coral', desc: '持续监控体积与 Web Vitals。', off: '// no budget', on: 'performance: { maxAssetSize: 600000 }', toggle: true },
];

function Widget() {
  const [on, setOn] = useState<string[]>([]);
  const [sel, setSel] = useState(0);
  const has = (id: string) => on.includes(id);
  const stage = STAGES[sel];
  const toggles = STAGES.filter((s) => s.toggle);

  let kb = 1400;
  if (has('Tree Shaking')) kb -= 250;
  if (has('Code Splitting')) kb -= 600;
  const exec = kb * 0.5;
  const load = kb * 1.2 + exec + (has('Loading') ? 250 : 700);
  let repeat = load;
  if (has('Content Hash')) {
    const fetched = has('Chunks') ? kb * 0.3 : kb;
    repeat = fetched * 1.2 + exec + (has('Loading') ? 250 : 700);
  }


  return (
    <>
      <div className="toolbar">
        <button type="button" className="btn primary" onClick={() => setOn(toggles.map((s) => s.id))}>
          全部启用
        </button>
        <button type="button" className="btn" onClick={() => setOn([])}>
          全部关闭
        </button>
        <span className="mono small muted">{on.length}/{toggles.length} enabled</span>
      </div>
      <div className="split">
        <ol className="pipeline">
          {STAGES.map((s, i) => {
            const Icon = s.icon;
            const active = !s.toggle || has(s.id);
            return (
              <li key={s.id}>
                <button type="button" className={`stage ${sel === i ? 'sel' : ''} ${active ? '' : 'off'}`} style={tone(s.accent)} aria-pressed={sel === i} onClick={() => setSel(i)}>
                  <Icon size={16} className="accent-text" aria-hidden />
                  <span className="mono">{s.id}</span>
                  <small className="mono accent-text">{s.toggle ? (active ? 'ON' : 'OFF') : 'BASE'}</small>
                </button>
              </li>
            );
          })}
          <li className="stage target" style={tone('mint')}>
            <Globe size={16} className="accent-text" aria-hidden />
            <span className="mono">Browser</span>
            <small className="mono accent-text">{fmtMs(load)}</small>
          </li>
        </ol>
        <div className="stack">
          <div className="tint detail" style={tone(stage.accent)}>
            <h4 className="mono accent-text">{stage.id}</h4>
            <p>{stage.desc}</p>
            {stage.toggle && (
              <Toggle on={has(stage.id)} accent={stage.accent} onClick={() => setOn(toggleIn(on, stage.id))}>
                {has(stage.id) ? '已启用' : '启用'} {stage.id}
              </Toggle>
            )}
          </div>
          <Code
            title="current setup"
            lines={STAGES.map((s) => ({
              text: has(s.id) ? s.on : s.off,
              mark: s === stage ? s.accent : undefined,
            }))}
          />
        </div>
      </div>
      <div className="grid cols-4 stats">
        <Stat label="initial JS" value={fmtKB(kb)} accent={kb < 700 ? 'mint' : 'coral'} />
        <Stat label="first visit" value={fmtMs(load)} accent={load < 1400 ? 'mint' : 'amber'} />
        <Stat label="after deploy" value={fmtMs(repeat)} accent={repeat < 1200 ? 'mint' : 'amber'} />
        <Stat label="budget" value={has('Measuring') ? (kb <= 600 ? 'PASS' : 'FAIL') : 'none'} accent={has('Measuring') ? (kb <= 600 ? 'mint' : 'coral') : 'gray'} />
      </div>
      <p className="hint">"after deploy" 表示你改了一点业务代码并重新发布后，老用户再次访问的耗时。Chunks 和 Content Hash 要一起启用才能省最多。</p>
    </>
  );
}

export const fullPicture: LessonDef = {
  id: 'full-picture',
  title: '串起来看：',
  keyword: 'The Full Picture',
  accent: 'mint',
  summary: '从源码到浏览器，每一层都在回答同一个问题：用户此刻真正需要什么，以及怎样最快地送到。',
  concept: (
    <Analogy icon={Globe} label="一条流水线" accent="mint">
      源码先变成 module graph，再经过裁剪、拆分和合并生成 chunks，盖上 contenthash 的印章，按合适的加载策略送到浏览器，最后由测量工具确认效果。
    </Analogy>
  ),
  widgetTitle: '组装 Build Pipeline',
  Widget,
  takeaway: {
    lead: 'Remember',
    text: '少写、少打包、按需加载、长期缓存、持续测量。性能是这整条流水线一起工作的结果。',
  },
};
