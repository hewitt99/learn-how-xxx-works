import { useMemo, useState } from 'react';
import { Play, RotateCcw } from 'lucide-react';
import { Analogy, Code, Stat, type CodeLine, type LessonDef } from '../../../ui';

type Id = 'App' | 'Header' | 'Title' | 'Main' | 'List';
const TREE: Record<Id, { child: Id | null; sibling: Id | null; ret: Id | null }> = {
  App: { child: 'Header', sibling: null, ret: null },
  Header: { child: 'Title', sibling: 'Main', ret: 'App' },
  Title: { child: null, sibling: null, ret: 'Header' },
  Main: { child: 'List', sibling: null, ret: 'App' },
  List: { child: null, sibling: null, ret: 'Main' },
};

function buildTrace(): { id: Id; phase: 'begin' | 'complete' }[] {
  const out: { id: Id; phase: 'begin' | 'complete' }[] = [];
  const walk = (id: Id | null) => {
    if (!id) return;
    out.push({ id, phase: 'begin' });
    walk(TREE[id].child);
    out.push({ id, phase: 'complete' });
    walk(TREE[id].sibling);
  };
  walk('App');
  return out;
}

function Widget() {
  const trace = useMemo(buildTrace, []);
  const [step, setStep] = useState(0);
  const current = trace[Math.min(step, trace.length - 1)];
  const done = step >= trace.length;
  const lines: CodeLine[] = trace.map((t, i) => ({
    text: `${String(i + 1).padStart(2, '0')}  ${t.phase === 'begin' ? 'beginWork' : 'completeWork'}(${t.id})`,
    mark: i === step && !done ? 'mint' : i < step ? 'dim' : undefined,
  }));

  return (
    <>
      <div className="toolbar">
        <button type="button" className="btn primary" disabled={done} onClick={() => setStep((s) => s + 1)}>
          <Play size={14} aria-hidden /> 下一步
        </button>
        <button type="button" className="btn" onClick={() => setStep(0)}>
          <RotateCcw size={14} aria-hidden /> 回到起点
        </button>
        <span className="mono small muted">{Math.min(step, trace.length)}/{trace.length}</span>
      </div>
      <div className="fiber-tree">
        {(Object.keys(TREE) as Id[]).map((id) => (
          <span key={id} className={`fiber-node mono ${!done && current.id === id ? 'on' : ''}`}>
            {id}
          </span>
        ))}
      </div>
      <Code title="work loop trace" lines={done ? [...lines, { text: '// render phase 结束，准备 commit', mark: 'mint' }] : lines} />
      <div className="grid cols-2 stats">
        <Stat label="unit of work" value={done ? 'done' : current.id} accent="mint" />
        <Stat label="phase" value={done ? 'commit next' : current.phase} accent="cyan" />
      </div>
    </>
  );
}

export const workLoop: LessonDef = {
  id: 'work-loop',
  title: '工作循环按链表',
  keyword: '遍历',
  accent: 'mint',
  summary: 'performUnitOfWork 先 beginWork 当前节点，有 child 就向下；没有就 completeWork，再找 sibling；兄弟也没有就沿 return 往上收尾。',
  concept: (
    <Analogy icon={Play} label="深度优先的链表行走" accent="mint">
      这和递归顺序一样，但是进度记在 nextUnitOfWork 上，而不是调用栈上。循环可以在任意单元之后停下来。
    </Analogy>
  ),
  widgetTitle: '单步执行 work loop',
  Widget,
  takeaway: {
    lead: 'Work Loop',
    text: 'beginWork 向下展开，completeWork 向上收尾。整棵树走完，render phase 才结束。',
  },
};
