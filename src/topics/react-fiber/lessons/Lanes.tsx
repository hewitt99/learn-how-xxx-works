import { useState } from 'react';
import { Gauge } from 'lucide-react';
import { Analogy, Code, Stat, Toggle, toggleIn, type LessonDef } from '../../../ui';

const LANES = [
  { id: 'SyncLane', bit: '0b0001', rank: 1, note: '点击、离散输入' },
  { id: 'InputContinuousLane', bit: '0b0100', rank: 2, note: '拖动、滚动' },
  { id: 'DefaultLane', bit: '0b10000', rank: 3, note: '普通 setState' },
  { id: 'TransitionLane', bit: '0b1000000', rank: 4, note: 'startTransition' },
] as const;

function Widget() {
  const [on, setOn] = useState<string[]>(['DefaultLane', 'TransitionLane']);
  const pending = LANES.filter((l) => on.includes(l.id));
  const winner = pending.slice().sort((a, b) => a.rank - b.rank)[0];

  return (
    <>
      <div className="chips">
        {LANES.map((l) => (
          <Toggle key={l.id} on={on.includes(l.id)} onClick={() => setOn(toggleIn(on, l.id))} accent={l.rank === 1 ? 'coral' : 'cyan'}>
            {l.id}
          </Toggle>
        ))}
      </div>
      <Code
        title="lanes bitmask"
        lines={[
          { text: `pendingLanes = ${pending.map((l) => l.bit).join(' | ') || '0'};` },
          { text: `nextLane = getHighestPriorityLane(pendingLanes);` },
          { text: winner ? `// 先处理 ${winner.id} · ${winner.note}` : '// 没有待处理更新', mark: winner ? 'mint' : 'dim' },
          { text: 'entangled lanes 会一起提交，避免撕裂' },
        ]}
      />
      <div className="grid cols-2 stats">
        <Stat label="pending" value={pending.length} accent="amber" />
        <Stat label="next lane" value={winner?.id ?? 'none'} accent="mint" />
      </div>
      <p className="hint">数字越小优先级越高。SyncLane 会打断尚未完成的 Transition 渲染。</p>
    </>
  );
}

export const lanes: LessonDef = {
  id: 'lanes',
  title: '用比特位表示',
  keyword: '优先级',
  accent: 'amber',
  summary: 'React 17 起用 lanes 取代 expiration time。每个更新带一条或多条 lane，调度器总是先做最高优先级的那一组。',
  concept: (
    <Analogy icon={Gauge} label="车道，不是队列号码" accent="amber">
      点击走 SyncLane，输入走 InputContinuousLane，普通更新走 DefaultLane，startTransition 走 TransitionLane。高优先级可以打断低优先级的 render。
    </Analogy>
  ),
  widgetTitle: '勾选待处理的 lanes',
  Widget,
  takeaway: {
    lead: 'Lanes',
    accent: 'amber',
    text: '优先级决定谁先 render。已经进入 commit 的工作不会被车道模型半路拆开。',
  },
};
