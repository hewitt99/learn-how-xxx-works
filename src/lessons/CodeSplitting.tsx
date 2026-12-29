import { useState } from 'react';
import { Scissors } from 'lucide-react';
import { Analogy, Code, Stat, Toggle, fmtKB, toggleIn, tone, type CodeLine, type LessonDef } from '../ui';

const PARTS = [
  { id: 'Settings', kb: 110 },
  { id: 'Chart', kb: 320 },
  { id: 'RichEditor', kb: 540 },
  { id: 'ExportPDF', kb: 260 },
];
const MAIN = 180;

function Widget() {
  const [lazy, setLazy] = useState<string[]>(['Chart']);
  const [opened, setOpened] = useState<string[]>([]);

  const initial = MAIN + PARTS.filter((p) => !lazy.includes(p.id)).reduce((s, p) => s + p.kb, 0);
  const later = PARTS.filter((p) => lazy.includes(p.id) && opened.includes(p.id)).reduce((s, p) => s + p.kb, 0);
  const all = MAIN + PARTS.reduce((s, p) => s + p.kb, 0);

  const lines: CodeLine[] = [
    { text: "import { lazy } from 'react';", mark: lazy.length ? undefined : 'dim' },
    ...PARTS.map((p): CodeLine =>
      lazy.includes(p.id)
        ? { text: `const ${p.id} = lazy(() => import(/* webpackChunkName: "${p.id}" */ './${p.id}'));`, mark: 'mint' }
        : { text: `import ${p.id} from './${p.id}';`, mark: 'coral' },
    ),
  ];

  return (
    <>
      <div className="control">
        <span className="control-label mono">Split with import()</span>
        <div className="chips">
          {PARTS.map((p) => (
            <Toggle
              key={p.id}
              on={lazy.includes(p.id)}
              onClick={() => {
                setLazy(toggleIn(lazy, p.id));
                setOpened(opened.filter((o) => o !== p.id));
              }}
            >
              {p.id}
            </Toggle>
          ))}
        </div>
      </div>
      <Code title="App.jsx" lines={lines} />
      <div className="chunks">
        <div className="chunk tint" style={tone('cyan')}>
          <div className="chunk-head mono">
            <span className="accent-text">main.js</span>
            <small>{fmtKB(initial)}</small>
          </div>
          <div className="chunk-mods">
            <span className="mod mono app">App</span>
            {PARTS.filter((p) => !lazy.includes(p.id)).map((p) => (
              <span key={p.id} className="mod mono runtime">
                {p.id}
              </span>
            ))}
          </div>
          <div className="small muted mono">initial · 立即下载</div>
        </div>
        {PARTS.filter((p) => lazy.includes(p.id)).map((p) => {
          const loaded = opened.includes(p.id);
          return (
            <div key={p.id} className={`chunk tint ${loaded ? '' : 'pending'}`} style={tone(loaded ? 'mint' : 'gray')}>
              <div className="chunk-head mono">
                <span className="accent-text">{p.id}.js</span>
                <small>{fmtKB(p.kb)}</small>
              </div>
              <div className="small muted mono">{loaded ? '✓ async loaded' : 'async · 尚未下载'}</div>
            </div>
          );
        })}
      </div>
      <div className="control">
        <span className="control-label mono">User opens</span>
        <div className="chips">
          {PARTS.map((p) => (
            <button
              key={p.id}
              type="button"
              className="btn"
              disabled={opened.includes(p.id)}
              onClick={() => setOpened([...opened, p.id])}
            >
              {opened.includes(p.id) ? '✓ ' : '打开 '}
              {p.id}
            </button>
          ))}
        </div>
        {opened.length > 0 && (
          <p className="small muted status-line">
            {opened[opened.length - 1]}：
            {lazy.includes(opened[opened.length - 1]) ? '现在才去下载它的 async chunk。' : '代码早已在 main.js 里，打开很快，但首屏已经替它付过费。'}
          </p>
        )}
      </div>
      <div className="grid cols-3 stats">
        <Stat label="initial JS" value={fmtKB(initial)} accent={initial < 700 ? 'mint' : 'amber'} />
        <Stat label="loaded later" value={fmtKB(later)} accent="cyan" />
        <Stat label="saved on first load" value={fmtKB(all - initial)} />
      </div>
    </>
  );
}

export const codeSplitting: LessonDef = {
  id: 'code-splitting',
  title: '按需加载：',
  keyword: 'Code Splitting',
  accent: 'violet',
  summary: '把静态 import 换成动态 import()，bundler 就会在这里切出一个 async chunk，等到真正用到时再下载。',
  concept: (
    <Analogy icon={Scissors} label="外卖拆单" accent="violet">
      不必把一整周的饭一次点齐。路由、弹窗、编辑器这类不常用的功能，等用户伸手要点时再下单。React 里常用{' '}
      <code>lazy()</code> 配合 <code>Suspense</code>，Vue 里常用路由的 <code>() =&gt; import(...)</code>。
    </Analogy>
  ),
  widgetTitle: '切开 Async Chunks',
  Widget,
  takeaway: {
    lead: 'Key insight',
    accent: 'violet',
    text: 'Code splitting 主要减少首屏体积，总代码量基本不变。拆分点放在路由边界和大组件上最划算。',
  },
};
