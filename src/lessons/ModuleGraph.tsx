import { useState } from 'react';
import { ArrowRight, FileCode, GitFork, LogIn, ShieldAlert } from 'lucide-react';
import { Code, Stat, Tiles, Toggle, tone, type CodeLine, type LessonDef } from '../ui';

const IDS = ['main', 'App', 'Header', 'List', 'utils', 'api'] as const;
type Id = (typeof IDS)[number];

const INITIAL: Record<Id, Id[]> = {
  main: ['App'],
  App: ['Header', 'List'],
  Header: ['utils'],
  List: ['api'],
  utils: [],
  api: ['utils'],
};

function walk(graph: Record<Id, Id[]>) {
  const order: Id[] = [];
  const cycles: [Id, Id][] = [];
  const visiting = new Set<Id>();
  const done = new Set<Id>();
  const visit = (id: Id) => {
    order.push(id);
    visiting.add(id);
    for (const dep of graph[id]) {
      if (visiting.has(dep)) cycles.push([id, dep]);
      else if (!done.has(dep)) visit(dep);
    }
    visiting.delete(id);
    done.add(id);
  };
  visit('main');
  return { order, cycles };
}

const POS: Record<Id, [number, number]> = {
  main: [30, 12],
  App: [70, 12],
  List: [82, 50],
  api: [70, 88],
  utils: [30, 88],
  Header: [18, 50],
};

const cap = (id: Id) => `use${id[0].toUpperCase()}${id.slice(1)}`;

function Widget() {
  const [graph, setGraph] = useState(INITIAL);
  const [sel, setSel] = useState<Id>('main');
  const { order, cycles } = walk(graph);
  const orphans = IDS.filter((id) => !order.includes(id));
  const cycleSet = new Set(cycles.flat());

  const toggleEdge = (to: Id) => {
    const cur = graph[sel];
    setGraph({ ...graph, [sel]: cur.includes(to) ? cur.filter((x) => x !== to) : [...cur, to] });
  };

  const lines: CodeLine[] = [
    ...graph[sel].map((d) => ({
      text: `import { ${cap(d)} } from './${d}';${cycles.some(([a, b]) => a === sel && b === d) ? ' // 循环依赖' : ''}`,
      mark: cycles.some(([a, b]) => a === sel && b === d) ? ('coral' as const) : ('cyan' as const),
    })),
    { text: graph[sel].length ? '' : '// 没有依赖' },
    ...(sel === 'main'
      ? graph.main.length
        ? graph.main.map((d) => ({ text: `${cap(d)}();` }))
        : [{ text: '// entry 为空' }]
      : [{ text: `export function ${cap(sel)}() { return '${sel}'; }` }]),
  ];

  const node = (id: Id) => {
    const orphan = orphans.includes(id);
    const isDep = graph[sel].includes(id);
    const accent = id === sel ? 'mint' : isDep ? 'cyan' : cycleSet.has(id) ? 'coral' : 'gray';
    const [x, y] = POS[id];
    return (
      <button
        key={id}
        type="button"
        className={`node mono ${orphan ? 'orphan' : ''}`}
        style={tone(accent, { left: `${x}%`, top: `${y}%` })}
        aria-pressed={id === sel}
        onClick={() => setSel(id)}
      >
        {id}.js
      </button>
    );
  };

  const edge = (from: Id, to: Id) => {
    const [[x1, y1], [x2, y2]] = [POS[from], POS[to]];
    const dx = x2 - x1;
    const dy = y2 - y1;
    const len = Math.hypot(dx, dy);
    const bend = graph[to].includes(from) ? 9 : 3;
    const cx = (x1 + x2) / 2 - (dy / len) * bend;
    const cy = (y1 + y2) / 2 + (dx / len) * bend;
    const at = (t: number): [number, number] => [
      (1 - t) ** 2 * x1 + 2 * (1 - t) * t * cx + t ** 2 * x2,
      (1 - t) ** 2 * y1 + 2 * (1 - t) * t * cy + t ** 2 * y2,
    ];
    // Stop the arrow just outside the target node box.
    let t = 1;
    while (t > 0.3 && Math.abs(at(t)[0] - x2) < 15 && Math.abs(at(t)[1] - y2) < 8.5) t -= 0.01;
    const [ex, ey] = at(t);
    const qx = x1 + (cx - x1) * t;
    const qy = y1 + (cy - y1) * t;
    const kind = cycles.some(([f, g]) => f === from && g === to) ? 'coral' : from === sel ? 'cyan' : 'gray';
    return <path key={`${from}-${to}`} d={`M${x1} ${y1} Q${qx} ${qy} ${ex} ${ey}`} className={`edge ${kind}`} markerEnd={`url(#arrow-${kind})`} />;
  };

  return (
    <>
      <p className="hint">点击任意模块查看它的源码，再勾选或取消它要 import 的模块。</p>
      <div className="split">
        <div className="stack">
          <div className="graph">
            <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden>
              <defs>
                {(['cyan', 'coral', 'gray'] as const).map((c) => (
                  <marker key={c} id={`arrow-${c}`} viewBox="0 0 10 10" refX="5" refY="5" markerUnits="userSpaceOnUse" markerWidth="3.6" markerHeight="3.6" orient="auto">
                    <path d="M0 0 10 5 0 10z" fill={c === 'gray' ? '#777' : `var(--${c})`} />
                  </marker>
                ))}
              </defs>
              {IDS.flatMap((f) => graph[f].map((t) => edge(f, t)))}
            </svg>
            {IDS.map(node)}
          </div>
          {orphans.length > 0 && (
            <p className="mono small amber-text">Unreachable：{orphans.map((o) => `${o}.js`).join(', ')} 不会进入 bundle</p>
          )}
        </div>
        <div className="stack">
          <Code title={`${sel}.js`} lines={lines} />
          <div className="control">
            <span className="control-label mono">{sel} imports</span>
            <div className="chips" data-testid="imports">
              {IDS.filter((id) => id !== sel).map((id) => (
                <Toggle key={id} accent="cyan" on={graph[sel].includes(id)} onClick={() => toggleEdge(id)}>
                  {id}
                </Toggle>
              ))}
            </div>
          </div>
        </div>
      </div>
      <div className="flow mono">
        <span className="control-label">Traverse</span>
        {order.map((id, i) => (
          <span key={id} className="flow-step">
            {i > 0 && <ArrowRight size={12} aria-hidden />}
            {id}
          </span>
        ))}
      </div>
      <div className="grid cols-3 stats">
        <Stat label="modules" value={order.length} />
        <Stat label="unreachable" value={orphans.length} accent={orphans.length ? 'amber' : 'mint'} />
        <Stat
          label="circular"
          value={cycles.length ? cycles.map(([a, b]) => `${a}→${b}`).join(', ') : 'none'}
          accent={cycles.length ? 'coral' : 'mint'}
        />
      </div>
    </>
  );
}

export const moduleGraph: LessonDef = {
  id: 'module-graph',
  title: '从入口画出',
  keyword: 'Module Graph',
  accent: 'cyan',
  summary: 'Bundler 从 entry 出发，读取每个文件里的 import，递归找到所有依赖，连成一张有向图。',
  concept: (
    <Tiles
      items={[
        { icon: LogIn, label: 'Entry', text: '打包的起点。只有从它能走到的模块才会被纳入。', accent: 'mint' },
        { icon: FileCode, label: 'Module', text: '一个可被 import 的文件：JS、TS、CSS，甚至图片。', accent: 'cyan' },
        { icon: GitFork, label: 'Dependency', text: 'import 语句就是图上的一条边。', accent: 'violet' },
        { icon: ShieldAlert, label: 'Circular', text: 'A 依赖 B、B 又依赖 A，执行时可能读到未初始化的值。', accent: 'coral' },
      ]}
    />
  ),
  widgetTitle: '改写 Module Graph',
  Widget,
  takeaway: {
    lead: 'Key insight',
    accent: 'cyan',
    text: '一切打包优化都建立在这张图上：拆分、删除死代码、判断哪些文件受影响，都要沿着 import 关系来算。',
  },
};
