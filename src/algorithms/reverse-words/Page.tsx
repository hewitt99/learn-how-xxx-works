import { ArrowDown, Binary, Scissors, Space, Type } from 'lucide-react';
import { Crumbs, Lesson } from '../../ui';
import { compareLesson, inplaceLesson, problemLesson, splitLesson } from './lessons';

const LESSONS = [problemLesson, splitLesson, inplaceLesson, compareLesson];
const FLOATERS = [Binary, Scissors, Space, Type];

export default function ReverseWordsPage() {
  return (
    <>
      <header className="hero">
        <Crumbs
          items={[
            { label: '万物如何运转', href: '/' },
            { label: '算法', href: '/algorithms' },
            { label: '反转字符串中的单词' },
          ]}
        />
        <div className="hero-grid" aria-hidden />
        <div className="glow g1" aria-hidden />
        <div className="glow g2" aria-hidden />
        {FLOATERS.map((Icon, i) => (
          <Icon key={i} className={`floater f${i % 6}`} aria-hidden />
        ))}
        <div className="hero-inner topic-hero-stagger">
          <p className="eyebrow mono">LeetCode 151 · Medium</p>
          <h1 className="mono">
            反转字符串中的单词
            <span>Reverse Words in a String</span>
          </h1>
          <p className="hero-sub">去掉多余空格，再把单词顺序反过来。先看常规拆分，再走一遍原地 O(1) 思路。</p>
          <a className="start tint" href="#layer-0">
            <span className="mono">
              <b>$</b> reverse words --interactive
            </span>
            <strong className="mono">开始拆题 →</strong>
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
        <p>演示在浏览器里逐步模拟，方便对照每一步的字符串。</p>
        <p>
          <a href="/algorithms">算法列表</a> · 151 reverse words
        </p>
      </footer>
    </>
  );
}
