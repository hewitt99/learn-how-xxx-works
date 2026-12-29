import { ArrowDown, ArrowLeft, Box, Braces, FileCode2, GitBranch, Package, Zap } from 'lucide-react';
import { Lesson } from '../../ui';
import { problem } from '../../lessons/Problem';
import { moduleGraph } from '../../lessons/ModuleGraph';
import { chunks } from '../../lessons/Chunks';
import { codeSplitting } from '../../lessons/CodeSplitting';
import { treeShaking } from '../../lessons/TreeShaking';
import { caching } from '../../lessons/Caching';
import { loading } from '../../lessons/Loading';
import { measuring } from '../../lessons/Measuring';
import { fullPicture } from '../../lessons/FullPicture';

const LESSONS = [problem, moduleGraph, chunks, codeSplitting, treeShaking, caching, loading, measuring, fullPicture];
const FLOATERS = [Box, Braces, FileCode2, GitBranch, Package, Zap];

function Logo() {
  return (
    <svg className="logo" viewBox="0 0 120 120" aria-hidden>
      <path className="logo-in l1" d="M8 30h22v22H8z" />
      <path className="logo-in l2" d="M8 68h22v22H8z" />
      <path className="logo-flow" d="M32 41c14 0 14 19 28 19M32 79c14 0 14-19 28-19" />
      <path className="logo-box" d="M62 38l26-13 26 13v44l-26 13-26-13z" />
      <path className="logo-edge" d="M62 38l26 13 26-13M88 51v44" />
    </svg>
  );
}

export default function BundlingPage() {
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
          <p className="eyebrow mono">Frontend Performance Lab</p>
          <h1 className="mono">
            前端打包与性能
            <span>Bundling & Performance</span>
          </h1>
          <p className="hero-sub">从一个慢吞吞的巨大 bundle 出发，动手拆解模块图、代码分割、Tree Shaking、缓存和加载策略。</p>
          <a className="start tint" href="#layer-0">
            <span className="mono">
              <b>$</b> npm run build --interactive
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
        <p>所有数字都是示意数据，练习均为浏览器内的模拟。</p>
        <p>
          <a href="/">learn.hewitt99.cn</a> · process exited with code 0
        </p>
      </footer>
    </>
  );
}
