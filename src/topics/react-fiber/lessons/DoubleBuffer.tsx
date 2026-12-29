import { useState } from 'react';
import { Copy } from 'lucide-react';
import { Analogy, Code, Stat, Toggle, type LessonDef } from '../../../ui';

function Widget() {
  const [text, setText] = useState('Hello');
  const [draft, setDraft] = useState('Hello Fiber');
  const [wip, setWip] = useState(false);
  const [committed, setCommitted] = useState(false);

  return (
    <>
      <div className="control">
        <span className="control-label mono">Next state</span>
        <input className="fiber-input" value={draft} onChange={(e) => { setDraft(e.target.value); setWip(false); setCommitted(false); }} />
      </div>
      <div className="toolbar">
        <Toggle on={wip} onClick={() => { setWip(true); setCommitted(false); }}>构建 workInProgress</Toggle>
        <button type="button" className="btn primary" disabled={!wip} onClick={() => { setText(draft); setCommitted(true); setWip(false); }}>
          commit 交换指针
        </button>
      </div>
      <div className="split">
        <div className="tint pad" >
          <p className="eyebrow mono">current</p>
          <p className="mono">{text}</p>
          <p className="small muted">屏幕上正在显示的树</p>
        </div>
        <div className="tint pad">
          <p className="eyebrow mono">workInProgress</p>
          <p className="mono">{wip || committed ? draft : '—'}</p>
          <p className="small muted">{committed ? '已经变成新的 current' : '正在内存里准备的下一棵树'}</p>
        </div>
      </div>
      <Code
        title="double buffering"
        lines={[
          { text: 'fiberRoot.current = currentTree;', mark: 'cyan' },
          { text: `workInProgress = createFiber(${JSON.stringify(draft)});`, mark: wip ? 'amber' : undefined },
          { text: 'fiberRoot.current = finishedWork; // commit 后交换', mark: committed ? 'mint' : 'dim' },
          { text: 'current.alternate === workInProgress;' },
        ]}
      />
      <div className="grid cols-2 stats">
        <Stat label="on screen" value={text} accent="cyan" />
        <Stat label="phase" value={committed ? 'committed' : wip ? 'rendering' : 'idle'} accent={committed ? 'mint' : 'amber'} />
      </div>
    </>
  );
}

export const doubleBuffer: LessonDef = {
  id: 'double-buffer',
  title: '屏幕上的树和正在建的树',
  keyword: '交替',
  accent: 'amber',
  summary: 'current 是已经提交的树。更新时 React 在 workInProgress 上改。两棵树通过 alternate 互相指向，commit 时只交换根指针。',
  concept: (
    <Analogy icon={Copy} label="双缓冲" accent="amber">
      就像图形里的前后缓冲：用户继续看 current，React 在另一棵树上干活。失败或被更高优先级打断时，丢掉 workInProgress 即可。
    </Analogy>
  ),
  widgetTitle: '先建 WIP，再 commit 交换',
  Widget,
  takeaway: {
    lead: 'Double Buffering',
    accent: 'amber',
    text: '不要在 current 上直接改 UI。先完成 workInProgress，再一次性提交，画面才不会出现半成品。',
  },
};
