import { useState } from 'react';
import { Pause, Paintbrush } from 'lucide-react';
import { Code, Stat, Tiles, type LessonDef } from '../../../ui';

const STEPS = [
  { phase: 'render', text: 'beginWork / completeWork，可中断' },
  { phase: 'render', text: '给 Fiber 打上 Placement / Update / Deletion' },
  { phase: 'commit', text: 'Before Mutation：读取 DOM 快照' },
  { phase: 'commit', text: 'Mutation：插入、更新、删除 DOM' },
  { phase: 'commit', text: 'Layout：useLayoutEffect 与 ref' },
] as const;

function Widget() {
  const [step, setStep] = useState(0);
  const [interrupted, setInterrupted] = useState(false);
  const current = STEPS[Math.min(step, STEPS.length - 1)];
  const inCommit = step >= 2;
  const done = step >= STEPS.length;

  return (
    <>
      <div className="toolbar">
        <button type="button" className="btn primary" disabled={done} onClick={() => { setInterrupted(false); setStep((s) => s + 1); }}>
          下一步
        </button>
        <button
          type="button"
          className="btn"
          disabled={inCommit || done}
          onClick={() => { setInterrupted(true); setStep(0); }}
        >
          <Pause size={14} aria-hidden /> 在 render 中插入更高优先级更新
        </button>
      </div>
      {interrupted && <p className="hint">render 被丢掉，workInProgress 重建。commit 一旦开始就不能这样打断。</p>}
      <ol className="pipeline">
        {STEPS.map((s, i) => (
          <li key={s.text}>
            <div className={`stage ${i === step && !done ? 'sel' : ''} ${i < step ? '' : 'off'}`}>
              <span className="mono">{s.phase}</span>
              <small>{s.text}</small>
            </div>
          </li>
        ))}
      </ol>
      <Code
        title="phases"
        lines={[
          { text: '// render phase: 可暂停、可丢弃', mark: !inCommit ? 'cyan' : 'dim' },
          { text: 'renderRootConcurrent() / renderRootSync()', mark: !inCommit ? 'cyan' : undefined },
          { text: '// commit phase: 同步执行，必须一次做完', mark: inCommit ? 'coral' : 'dim' },
          { text: 'commitRoot(finishedWork);', mark: inCommit ? 'coral' : undefined },
        ]}
      />
      <div className="grid cols-2 stats">
        <Stat label="phase" value={done ? 'idle' : current.phase} accent={inCommit ? 'coral' : 'cyan'} />
        <Stat label="DOM" value={step >= 4 ? 'mutated' : 'unchanged'} accent={step >= 4 ? 'mint' : 'gray'} />
      </div>
    </>
  );
}

export const renderCommit: LessonDef = {
  id: 'render-commit',
  title: '先在内存里算完，再一次性',
  keyword: '提交',
  accent: 'violet',
  summary: 'render phase 只计算下一棵树，可以暂停。commit phase 才改 DOM，并且必须同步做完，否则用户会看到不一致的界面。',
  concept: (
    <Tiles
      items={[
        { icon: Pause, label: 'Render', text: '对比 Fiber、调用组件函数、收集副作用。可以被更高优先级更新打断。', accent: 'cyan' },
        { icon: Paintbrush, label: 'Commit', text: 'before mutation → mutation → layout。DOM 更新和 useLayoutEffect 都在这里。', accent: 'coral' },
      ]}
    />
  ),
  widgetTitle: '走一遍 render 与 commit',
  Widget,
  takeaway: {
    lead: 'Phases',
    accent: 'violet',
    text: '把“算什么”和“改屏幕”分开，React 才能安全地丢弃一次未完成的 render。',
  },
};
