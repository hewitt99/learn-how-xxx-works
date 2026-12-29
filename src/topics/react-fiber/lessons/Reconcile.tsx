import { useState } from 'react';
import { KeyRound } from 'lucide-react';
import { Analogy, Code, Stat, Toggle, type LessonDef } from '../../../ui';

const START = [
  { id: 'a', label: 'Ada' },
  { id: 'b', label: 'Grace' },
  { id: 'c', label: 'Alan' },
];

function Widget() {
  const [keyed, setKeyed] = useState(true);
  const [items, setItems] = useState(START);
  const reversed = items[0].id === 'c';

  const rows = items.map((item, i) => {
    const oldIndex = START.findIndex((s) => s.id === item.id);
    const reused = keyed ? true : oldIndex === i;
    return { ...item, reused, key: keyed ? item.id : String(i) };
  });

  return (
    <>
      <Toggle on={keyed} onClick={() => setKeyed(!keyed)}>使用稳定的 key</Toggle>
      <div className="toolbar">
        <button type="button" className="btn primary" onClick={() => setItems(reversed ? START : [...START].reverse())}>
          反转列表
        </button>
      </div>
      <div className="chunks">
        {rows.map((r) => (
          <div key={r.key + r.label} className={`chunk tint ${r.reused ? '' : 'pending'}`}>
            <div className="chunk-head mono">
              <span>{r.label}</span>
              <small>key={r.key}</small>
            </div>
            <p className="small muted">{r.reused ? '复用原来的 Fiber 和 state' : '当成新节点，state 会丢'}</p>
          </div>
        ))}
      </div>
      <Code
        title="list.jsx"
        code={
          keyed
            ? `{items.map(item => <Row key={item.id} name={item.label} />)}`
            : `{items.map((item, i) => <Row key={i} name={item.label} />)}`
        }
      />
      <Stat label="reuse" value={rows.every((r) => r.reused) ? 'all fibers' : 'by index only'} accent={keyed ? 'mint' : 'coral'} />
    </>
  );
}

export const reconcile: LessonDef = {
  id: 'reconcile',
  title: '对比前后两棵树：',
  keyword: 'Keys',
  accent: 'coral',
  summary: '同类型、同 key 的 Fiber 会被复用。列表如果用 index 当 key，反转后 React 以为每个位置只是改了文字，输入框里的 state 会错位。',
  concept: (
    <Analogy icon={KeyRound} label="身份证，不是座位号" accent="coral">
      key 告诉协调器“这还是同一个人”。没有稳定 key 时，React 只能按位置比对，移动节点会被看成更新。
    </Analogy>
  ),
  widgetTitle: '反转列表，观察 Fiber 是否复用',
  Widget,
  takeaway: {
    lead: 'Reconciliation',
    accent: 'coral',
    text: '类型变了就拆掉重建。类型没变则更新 props。列表里用稳定 key，才能在重排时保住组件状态。',
  },
};
