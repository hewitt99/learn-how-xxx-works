import { useState } from 'react';
import { Link } from 'lucide-react';
import { Analogy, Code, Stat, Toggle, type LessonDef } from '../../../ui';

function Widget() {
  const [swap, setSwap] = useState(false);
  const [stage, setStage] = useState(0);
  const hooks = swap
    ? [
        { i: 0, name: 'useEffect', value: 'effect()' },
        { i: 1, name: 'useState', value: '0' },
      ]
    : [
        { i: 0, name: 'useState', value: '0' },
        { i: 1, name: 'useEffect', value: 'effect()' },
      ];
  const broken = swap;

  return (
    <>
      <Toggle on={swap} onClick={() => setSwap(!swap)} accent="coral">
        在条件里调换 Hooks 顺序
      </Toggle>
      <div className="fiber-tree">
        {hooks.map((h) => (
          <span key={h.i} className={`fiber-node mono ${broken ? 'sib' : 'on'}`}>
            #{h.i} {h.name} = {broken && h.i === 0 ? '读到了 state 槽里的 effect' : h.value}
          </span>
        ))}
      </div>
      <Code
        title="fiber.memoizedState"
        lines={[
          { text: 'hook0 = fiber.memoizedState; // useState' , mark: swap ? 'coral' : 'mint' },
          { text: 'hook1 = hook0.next;          // useEffect', mark: swap ? 'coral' : 'cyan' },
          { text: swap ? '// 顺序变了，链表对不上号' : '// 每次渲染都按同样顺序走链表', mark: swap ? 'coral' : 'mint' },
        ]}
      />
      <div className="toolbar">
        <button type="button" className="btn primary" onClick={() => setStage((s) => (s + 1) % 5)}>
          推进全图 · {['idle', 'schedule', 'render', 'commit', 'paint'][stage]}
        </button>
      </div>
      <ol className="pipeline">
        {['schedule：更新进入对应 lane', 'render：work loop 遍历 Fiber', 'WIP：在 alternate 上完成新树', 'commit：同步改 DOM', 'paint：浏览器画出来'].map((t, i) => (
          <li key={t}>
            <div className={`stage ${stage === i + 1 ? 'sel' : ''} ${stage > i + 1 ? '' : 'off'}`}>
              <span className="mono">{t}</span>
            </div>
          </li>
        ))}
      </ol>
      <div className="grid cols-2 stats">
        <Stat label="hooks" value={broken ? 'mismatch' : 'stable'} accent={broken ? 'coral' : 'mint'} />
        <Stat label="pipeline" value={['idle', 'schedule', 'render', 'commit', 'paint'][stage]} accent="cyan" />
      </div>
    </>
  );
}

export const hooksPicture: LessonDef = {
  id: 'hooks-picture',
  title: 'Hooks 挂在 Fiber 上，最后看',
  keyword: '全图',
  accent: 'mint',
  summary: '函数组件的 Hooks 是 fiber.memoizedState 上的链表。调用顺序必须稳定。把调度、遍历、双缓冲和提交串起来，就是一次更新的全貌。',
  concept: (
    <Analogy icon={Link} label="按顺序取下的挂钩" accent="mint">
      第一次渲染时按调用顺序挂上 hook。之后每次渲染都从链表头走到尾。中间插入或跳过一个 Hook，后面的状态都会错位。
    </Analogy>
  ),
  widgetTitle: '打乱 Hooks，再走一遍更新全图',
  Widget,
  takeaway: {
    lead: 'Remember',
    text: '更新先进入 lane，再在 workInProgress 上可中断地遍历 Fiber，最后同步 commit。Hooks 只是 Fiber 上的一份链表状态。',
  },
};
