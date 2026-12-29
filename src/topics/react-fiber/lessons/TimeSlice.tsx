import { useState } from 'react';
import { Timer } from 'lucide-react';
import { Analogy, Code, Meter, Stat, Toggle, fmtMs, type LessonDef } from '../../../ui';

function Widget() {
  const [units, setUnits] = useState(12);
  const [yieldOn, setYieldOn] = useState(true);
  const budget = 5;
  const cost = 2;
  const slices: number[] = [];
  let left = units;
  if (!yieldOn) slices.push(units * cost);
  else {
    while (left > 0) {
      const take = Math.min(left, Math.floor(budget / cost));
      slices.push(take * cost);
      left -= take;
    }
  }
  const longest = Math.max(...slices);

  return (
    <>
      <div className="control">
        <span className="control-label mono">Fiber units · {units}</span>
        <input type="range" min={4} max={24} value={units} onChange={(e) => setUnits(Number(e.target.value))} />
      </div>
      <Toggle on={yieldOn} onClick={() => setYieldOn(!yieldOn)}>shouldYield 时间切片</Toggle>
      <div className="stack">
        {slices.map((ms, i) => (
          <div key={i}>
            <p className="small mono muted">slice {i + 1} · {fmtMs(ms)}</p>
            <Meter value={ms} max={Math.max(20, units * cost)} accent={ms > 16 ? 'coral' : 'mint'} budget={16} />
          </div>
        ))}
      </div>
      <Code
        title="scheduler"
        code={
          yieldOn
            ? `while (next && !shouldYield()) {\n  next = performUnitOfWork(next);\n}\nif (next) {\n  // 把控制权交还浏览器，下一帧继续\n  scheduleCallback(workLoop);\n}`
            : `while (next) {\n  next = performUnitOfWork(next); // 不让出，主线程一直忙\n}`
        }
      />
      <div className="grid cols-3 stats">
        <Stat label="slices" value={slices.length} accent="cyan" />
        <Stat label="longest" value={fmtMs(longest)} accent={longest > 16 ? 'coral' : 'mint'} />
        <Stat label="yield" value={yieldOn ? 'on' : 'off'} accent={yieldOn ? 'mint' : 'amber'} />
      </div>
    </>
  );
}

export const timeSlice: LessonDef = {
  id: 'time-slice',
  title: '一帧里做不完就',
  keyword: '让出',
  accent: 'cyan',
  summary: 'Concurrent render 会在 shouldYield() 为真时暂停。Scheduler 用 MessageChannel 安排后续工作，浏览器得以处理输入和绘制。',
  concept: (
    <Analogy icon={Timer} label="5ms 时间片" accent="cyan">
      经典讲解里，React 大约每 5ms 检查一次是否该让出。具体截止时间由 Scheduler 按帧率和优先级计算，但核心不变：工作可暂停。
    </Analogy>
  ),
  widgetTitle: '打开或关闭时间切片',
  Widget,
  takeaway: {
    lead: 'Time Slicing',
    accent: 'cyan',
    text: '时间切片只发生在 concurrent 的 render phase。同步更新和 commit 仍然会一口气做完。',
  },
};
