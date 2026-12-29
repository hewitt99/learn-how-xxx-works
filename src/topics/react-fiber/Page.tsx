import { ArrowDown, ArrowLeft, Cpu, GitBranch, Layers, Pause, Timer, Workflow } from 'lucide-react';
import { Lesson } from '../../ui';
import { problem } from './lessons/Problem';
import { fiberNode } from './lessons/FiberNode';
import { workLoop } from './lessons/WorkLoop';
import { doubleBuffer } from './lessons/DoubleBuffer';
import { renderCommit } from './lessons/RenderCommit';
import { timeSlice } from './lessons/TimeSlice';
import { lanes } from './lessons/Lanes';
import { reconcile } from './lessons/Reconcile';
import { hooksPicture } from './lessons/HooksPicture';

const LESSONS = [problem, fiberNode, workLoop, doubleBuffer, renderCommit, timeSlice, lanes, reconcile, hooksPicture];
const FLOATERS = [Cpu, GitBranch, Layers, Pause, Timer, Workflow];

function Logo() {
  return (
    <svg className="logo" viewBox="0 0 120 120" aria-hidden>
      <circle className="logo-box" cx="60" cy="28" r="12" />
      <circle className="logo-in l1" cx="32" cy="68" r="12" />
      <circle className="logo-in l2" cx="88" cy="68" r="12" />
      <path className="logo-flow" d="M60 40v12H32v4M60 52h28v4" />
      <path className="logo-edge" d="M32 80v16M88 80v16" />
    </svg>
  );
}

export default function ReactFiberPage() {
  return (
    <>
      <a className="back-hub mono" href="/">
        <ArrowLeft size={14} aria-hidden /> 返回首页
      </a>
      <header className="hero">
        <div className="hero-grid" aria-hidden />
        <div className="glow g1" aria-hidden />
        <div className="glow g2" aria-hidden />
        {FLOATERS.map((Icon, i) => (
          <Icon key={i} className={`floater f${i}`} aria-hidden />
        ))}
        <div className="hero-inner topic-hero-stagger">
          <Logo />
          <p className="eyebrow mono">React Internals Lab</p>
          <h1 className="mono">
            React Fiber
            <span>Reconciler Internals</span>
          </h1>
          <p className="hero-sub">从会堵住主线程的递归协调出发，拆开 Fiber 链表、工作循环、双缓冲、时间切片和 lanes。</p>
          <a className="start tint" href="#layer-0">
            <span className="mono">
              <b>$</b> react --fiber --interactive
            </span>
            <strong className="mono">开始学习 →</strong>
          </a>
          <a className="cue mono" href="#layer-0">
            Scroll to begin <ArrowDown size={14} aria-hidden />
          </a>
        </div>
      </header>
      <main>
        {LESSONS.map((l, i) => (
          <Lesson key={l.id} def={l} index={i} />
        ))}
      </main>
      <footer className="footer mono">
        <p>图示是教学模型，省略了 React 源码里的大量分支。</p>
        <p>
          <a href="/">learn.hewitt99.cn</a> · fiber walk complete
        </p>
      </footer>
    </>
  );
}
