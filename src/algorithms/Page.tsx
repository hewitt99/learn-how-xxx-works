import { ArrowLeft, Binary, Braces, ListOrdered } from 'lucide-react';
import { PROBLEMS, problemPath } from './registry';
import { Reveal, tone } from '../ui';

const FLOATERS = [Binary, Braces, ListOrdered];

export default function AlgorithmsPage() {
  return (
    <>
      <a className="back-hub mono" href="/">
        <ArrowLeft size={14} aria-hidden /> 返回首页
      </a>
      <header className="hero hub-hero">
        <div className="hero-grid" aria-hidden />
        <div className="glow g1" aria-hidden />
        <div className="glow g2" aria-hidden />
        {FLOATERS.map((Icon, i) => (
          <Icon key={i} className={`floater f${i}`} aria-hidden />
        ))}
        <div className="hero-inner topic-hero-stagger">
          <p className="eyebrow mono">Algorithms Lab</p>
          <h1 className="mono">
            算法
            <span>一道题拆开看</span>
          </h1>
          <p className="hero-sub">先把题意和边界讲清楚，再用分步演示把解法走一遍。以后的题目也会按同样的方式加进来。</p>
        </div>
      </header>
      <main className="hub-main">
        <Reveal className="hub-group hub-enter">
          <h2 className="mono hub-group-title">题目</h2>
          <div className="hub-grid">
            {PROBLEMS.map((p, i) => (
              <a
                key={p.slug}
                className="topic-card tint hub-card-enter"
                href={problemPath(p.slug)}
                style={tone('mint', { animationDelay: `${0.12 + i * 0.1}s` })}
              >
                <p className="eyebrow mono">
                  LeetCode {p.id} · {p.difficulty}
                </p>
                <h3 className="mono">{p.title}</h3>
                <p>{p.summary}</p>
                <p className="topic-tags mono">{p.tags.join(' · ')}</p>
                <strong className="mono mint-text">打开这题 →</strong>
              </a>
            ))}
          </div>
        </Reveal>
      </main>
      <footer className="footer mono">
        <p>新题写好后，会先出现在这个列表里。</p>
        <p>
          <a href="/">learn.hewitt99.cn</a> · algorithms
        </p>
      </footer>
    </>
  );
}
