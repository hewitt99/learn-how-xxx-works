import { useState } from 'react';
import { GitBranch, Link2, CornerLeftUp } from 'lucide-react';
import { Code, Stat, Tiles, tone, type LessonDef } from '../../../ui';

type Id = 'App' | 'Header' | 'Main' | 'Title' | 'List';
const NODES: Record<Id, { child: Id | null; sibling: Id | null; ret: Id | null }> = {
  App: { child: 'Header', sibling: null, ret: null },
  Header: { child: 'Title', sibling: 'Main', ret: 'App' },
  Title: { child: null, sibling: null, ret: 'Header' },
  Main: { child: 'List', sibling: null, ret: 'App' },
  List: { child: null, sibling: null, ret: 'Main' },
};
const IDS = Object.keys(NODES) as Id[];

function Widget() {
  const [sel, setSel] = useState<Id>('Header');
  const n = NODES[sel];
  return (
    <>
      <div className="fiber-tree">
        {IDS.map((id) => (
          <button
            key={id}
            type="button"
            className={`fiber-node mono ${sel === id ? 'on' : ''} ${n.child === id ? 'child' : ''} ${n.sibling === id ? 'sib' : ''} ${n.ret === id ? 'ret' : ''}`}
            style={tone(sel === id ? 'mint' : n.child === id ? 'cyan' : n.sibling === id ? 'amber' : n.ret === id ? 'violet' : 'gray')}
            onClick={() => setSel(id)}
          >
            {id}
          </button>
        ))}
      </div>
      <p className="legend small">
        <span className="mint-text">■ 当前</span> <span style={{ color: 'var(--cyan)' }}>■ child</span>{' '}
        <span className="amber-text">■ sibling</span> <span style={{ color: 'var(--violet)' }}>■ return</span>
      </p>
      <Code
        title={`${sel} fiber`}
        lines={[
          { text: `fiber.type = ${sel};` },
          { text: `fiber.child = ${n.child ?? 'null'};`, mark: n.child ? 'cyan' : 'dim' },
          { text: `fiber.sibling = ${n.sibling ?? 'null'};`, mark: n.sibling ? 'amber' : 'dim' },
          { text: `fiber.return = ${n.ret ?? 'null'};`, mark: n.ret ? 'violet' : 'dim' },
        ]}
      />
      <div className="grid cols-3 stats">
        <Stat label="child" value={n.child ?? 'null'} accent="cyan" />
        <Stat label="sibling" value={n.sibling ?? 'null'} accent="amber" />
        <Stat label="return" value={n.ret ?? 'null'} accent="violet" />
      </div>
    </>
  );
}

export const fiberNode: LessonDef = {
  id: 'fiber-node',
  title: '每个组件对应一个',
  keyword: 'Fiber',
  accent: 'cyan',
  summary: 'Fiber 是链表节点，不是递归栈帧。child 指向第一个孩子，sibling 指向下一个兄弟，return 指向父节点。',
  concept: (
    <Tiles
      items={[
        { icon: GitBranch, label: 'child', text: '向下进入子树。没有孩子时为 null。', accent: 'cyan' },
        { icon: Link2, label: 'sibling', text: '同一层从左到右串起来，形成单向链表。', accent: 'amber' },
        { icon: CornerLeftUp, label: 'return', text: '子树做完后回到父节点，相当于原来的调用栈返回。', accent: 'violet' },
      ]}
    />
  ),
  widgetTitle: '点选 Fiber，看三条指针',
  Widget,
  takeaway: {
    lead: 'Fiber',
    accent: 'cyan',
    text: '有了 child / sibling / return，遍历可以停在任意节点，稍后再从同一个 Fiber 继续。',
  },
};
