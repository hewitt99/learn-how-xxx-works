import { useState } from 'react';
import { AlertTriangle, FileCheck2, Sprout } from 'lucide-react';
import { Code, Segmented, Stat, Tiles, Toggle, toggleIn, tone, type CodeLine, type LessonDef } from '../ui';

const FNS = [
  { id: 'add', kb: 4 },
  { id: 'debounce', kb: 12 },
  { id: 'deepClone', kb: 18 },
  { id: 'formatDate', kb: 26 },
  { id: 'parseCSV', kb: 40 },
];

const MODES = ['ESM', 'ESM barrel', 'CommonJS'] as const;
type Mode = (typeof MODES)[number];

function Widget() {
  const [used, setUsed] = useState<string[]>(['add', 'debounce']);
  const [mode, setMode] = useState<Mode>('ESM');
  const [noSide, setNoSide] = useState(false);
  const [minify, setMinify] = useState(true);

  const hasFx = mode === 'ESM barrel';
  const kept = FNS.filter((f) => used.includes(f.id) || mode === 'CommonJS' || !minify);
  const fxDropped = hasFx && noSide;
  const finalKb = kept.reduce((s, f) => s + f.kb, 0) + (hasFx && !fxDropped ? 15 : 0);
  const full = FNS.reduce((s, f) => s + f.kb, 0) + (hasFx ? 15 : 0);
  const src = hasFx ? './lib' : './utils';

  const consumer =
    mode === 'CommonJS'
      ? `const utils = require('./utils');\n${used.map((u) => `utils.${u}(…);`).join('\n') || '// 模块照常执行'}`
      : used.length
        ? `import { ${used.join(', ')} } from '${src}';\n${used.map((u) => `${u}(…);`).join('\n')}`
        : `import * as lib from '${src}';\n// 没有调用任何导出`;

  const lib: CodeLine[] = FNS.map((f) => {
    const decl = mode === 'CommonJS' ? `exports.${f.id} = (x) => x;` : `export const ${f.id} = (x) => x;`;
    if (used.includes(f.id)) return { text: decl, mark: 'mint' };
    if (!kept.includes(f)) return { text: `${decl} // shaken`, mark: 'dim' };
    return { text: `${decl} // 仍保留`, mark: 'amber' };
  });
  if (hasFx) {
    lib.unshift({ text: "export * from './utils';" }, { text: "export * from './polyfill';" }, { text: '// 两个模块的内容：' });
    lib.push(
      fxDropped
        ? { text: 'initPolyfill(); // dropped', mark: 'dim' }
        : { text: 'initPolyfill(); // polyfill 的副作用被保留', mark: 'coral' },
    );
  }

  let reason = '静态 ESM 加上 minify：没用到的导出被移除了。';
  if (mode === 'CommonJS') reason = 'CommonJS 在运行时给 exports 赋值，bundler 很难判断哪些可以删，往往保留整个模块。';
  else if (!minify) reason = '没有 minify 时，未使用的导出只会被标记出来，仍然留在产物里。';
  else if (fxDropped) reason = 'sideEffects: false 让没被引用的 polyfill 模块连同顶层代码一起被丢弃。';
  else if (hasFx) reason = 'barrel 文件会转发 polyfill.js。函数可以摇掉，但 polyfill.js 的顶层代码仍会被执行，试着打开 sideEffects: false。';

  return (
    <>
      <div className="control">
        <span className="control-label mono">Used exports</span>
        <div className="chips">
          {FNS.map((f) => (
            <Toggle key={f.id} on={used.includes(f.id)} onClick={() => setUsed(toggleIn(used, f.id))}>
              {f.id}
            </Toggle>
          ))}
        </div>
      </div>
      <Segmented label="Module format" value={mode} options={MODES} onChange={setMode} />
      <div className="chips">
        <Toggle on={minify} accent="violet" onClick={() => setMinify(!minify)}>minify</Toggle>
        <Toggle on={noSide} accent="amber" disabled={mode !== 'ESM barrel'} onClick={() => setNoSide(!noSide)}>
          &quot;sideEffects&quot;: false
        </Toggle>
      </div>
      <div className="split">
        <Code title="app.js" code={consumer} />
        <Code title={hasFx ? 'lib (barrel)' : 'utils.js'} lines={lib} />
      </div>
      <div className={`tree ${hasFx ? 'six' : ''}`} data-testid="tree">
        {FNS.map((f) => {
          const state = used.includes(f.id) ? 'mint' : kept.includes(f) ? 'amber' : 'gray';
          return (
            <div key={f.id} className={`leaf tint mono ${state === 'gray' ? 'fallen' : ''}`} style={tone(state)}>
              <strong>{f.id}</strong>
              <span>{state === 'mint' ? 'used' : state === 'amber' ? 'kept' : 'shaken'}</span>
            </div>
          );
        })}
        {hasFx && (
          <div className={`leaf tint mono ${fxDropped ? 'fallen' : ''}`} style={tone(fxDropped ? 'gray' : 'coral')}>
            <strong>polyfill</strong>
            <span>{fxDropped ? 'dropped' : 'effect'}</span>
          </div>
        )}
      </div>
      <p className="small muted">{reason}</p>
      <div className="grid cols-2 stats">
        <Stat label="output" value={`${finalKb} KB`} accent={kept.some((f) => !used.includes(f.id)) || (hasFx && !fxDropped) ? 'amber' : 'mint'} />
        <Stat label="removed" value={`${full - finalKb} KB`} />
      </div>
    </>
  );
}

export const treeShaking: LessonDef = {
  id: 'tree-shaking',
  title: '摇掉死代码：',
  keyword: 'Tree Shaking',
  accent: 'mint',
  summary: '借助 ES Module 的静态结构，找出从未被引用的导出，并在压缩阶段把它们从产物中删掉。',
  concept: (
    <Tiles
      items={[
        { icon: Sprout, label: 'ESM', text: '静态的 import / export 让 bundler 在构建时就知道谁用了谁。', accent: 'mint' },
        { icon: AlertTriangle, label: 'Side Effects', text: '执行即产生外部影响的代码不能随便删，比如 polyfill。', accent: 'coral' },
        { icon: FileCheck2, label: 'sideEffects', text: <>在 package.json 里声明 <code>false</code>，允许放心丢弃未用模块。</>, accent: 'amber' },
      ]}
    />
  ),
  widgetTitle: '挑选用到的 Exports',
  Widget,
  takeaway: {
    lead: 'Important',
    accent: 'amber',
    text: 'Tree shaking 依赖 ESM、生产环境压缩和正确的副作用声明。引入 CSS 或 polyfill 的模块如果被误标为无副作用，会悄悄丢失。',
  },
};
