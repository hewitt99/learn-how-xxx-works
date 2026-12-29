import { useState } from 'react';
import { Ban, Clock, Layers, MousePointerClick } from 'lucide-react';
import { Code, Segmented, Stat, Tiles, fmtMs, tone, type LessonDef } from '../../../ui';

type Mode = 'Stack' | 'Fiber';

function Widget() {
  const [mode, setMode] = useState<Mode>('Stack');
  const [size, setSize] = useState(800);
  const [ran, setRan] = useState(false);
  const block = mode === 'Stack' ? size * 0.18 : 5;
  const frames = mode === 'Stack' ? 1 : Math.ceil((size * 0.18) / 5);
  const health = block > 50 ? 'coral' : block > 16 ? 'amber' : 'mint';

  return (
    <>
      <Segmented label="Reconciler" value={mode} options={['Stack', 'Fiber'] as const} onChange={(v) => { setMode(v); setRan(false); }} />
      <div className="control">
        <span className="control-label mono">Update size · {size} components</span>
        <input type="range" min={200} max={2000} step={100} value={size} onChange={(e) => { setSize(Number(e.target.value)); setRan(false); }} />
      </div>
      <div className="toolbar">
        <button type="button" className="btn primary" onClick={() => setRan(true)}>
          触发一次更新
        </button>
      </div>
      <div className="split">
        <div className="browser">
          <div className="browser-bar mono">main thread</div>
          <div className="browser-body">
            <div className="spinner" style={tone(ran ? health : 'gray')} />
            <p className="mono accent-text" style={tone(ran ? health : 'gray')}>
              {ran ? (mode === 'Stack' ? '递归走完整棵树，中途不能停' : '每 5ms 让出一次主线程') : '等待更新'}
            </p>
            <p className="muted small">
              {ran
                ? mode === 'Stack'
                  ? `点击和输入会被堵住约 ${fmtMs(block)}。`
                  : `单次占用约 ${fmtMs(block)}，其余工作拆到后续帧。`
                : 'Stack 会一口气做完；Fiber 可以暂停。'}
            </p>
          </div>
        </div>
        <Code
          title={mode === 'Stack' ? 'stackReconciler.js' : 'fiberWorkLoop.js'}
          code={
            mode === 'Stack'
              ? `function reconcile(node) {\n  update(node);\n  node.children.forEach(reconcile); // 递归，无法中断\n}\nreconcile(root); // 主线程被占住 ${Math.round(block)}ms`
              : `function workLoop() {\n  while (nextUnitOfWork && !shouldYield()) {\n    nextUnitOfWork = performUnitOfWork(nextUnitOfWork);\n  }\n  if (nextUnitOfWork) schedule(workLoop); // 让出后继续\n}`
          }
        />
      </div>
      <div className="grid cols-3 stats">
        <Stat label="longest block" value={ran ? fmtMs(block) : '—'} accent={ran ? health : 'gray'} />
        <Stat label="frames" value={ran ? frames : '—'} accent="cyan" />
        <Stat label="input" value={ran ? (mode === 'Stack' ? 'blocked' : 'responsive') : 'idle'} accent={mode === 'Stack' ? 'coral' : 'mint'} />
      </div>
    </>
  );
}

export const problem: LessonDef = {
  id: 'fiber-problem',
  title: '旧的递归协调会堵住',
  keyword: '主线程',
  accent: 'coral',
  summary: 'React 15 的 Stack Reconciler 用递归走组件树。一次大更新必须做完，点击、输入和动画都会卡住。',
  concept: (
    <Tiles
      items={[
        { icon: Layers, label: 'Call Stack', text: '递归调用把整棵树压进调用栈，中途无法保存进度。', accent: 'coral' },
        { icon: Clock, label: 'Long Task', text: '组件一多，一次更新就会超过一帧，页面掉帧。', accent: 'amber' },
        { icon: MousePointerClick, label: 'Blocked Input', text: '主线程忙着 reconcile 时，点击和键盘事件只能排队。', accent: 'violet' },
        { icon: Ban, label: 'No Priority', text: '低优先级的列表刷新和高优先级的输入无法区分。', accent: 'cyan' },
      ]}
    />
  ),
  widgetTitle: '对比 Stack 与 Fiber 的一次更新',
  Widget,
  takeaway: {
    lead: 'Problem',
    accent: 'coral',
    text: 'Fiber 把协调拆成可暂停的工作单元，让 React 能在帧与帧之间把主线程还给浏览器。',
  },
};
