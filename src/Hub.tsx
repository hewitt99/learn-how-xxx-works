import { useMemo, useState } from 'react';
import { ArrowDown, BookOpen, Compass, Search } from 'lucide-react';
import { CATEGORIES, TOPICS, categoryLabel, topicPath } from './topics';
import { Reveal, Toggle, tone } from './ui';

export default function Hub() {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<string>('all');

  const liveCategories = useMemo(
    () => CATEGORIES.filter((c) => TOPICS.some((t) => t.category === c.id)),
    [],
  );

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return TOPICS.filter((t) => {
      if (category !== 'all' && t.category !== category) return false;
      if (!q) return true;
      const hay = [t.title, t.summary, t.slug, categoryLabel(t.category), ...t.tags].join(' ').toLowerCase();
      return hay.includes(q);
    });
  }, [query, category]);

  return (
    <>
      <header className="hero hub-hero">
        <div className="hero-grid" aria-hidden />
        <div className="glow g1" aria-hidden />
        <div className="glow g2" aria-hidden />
        <BookOpen className="floater f0" aria-hidden />
        <Compass className="floater f1" aria-hidden />
        <Search className="floater f3" aria-hidden />
        <div className="hero-inner">
          <p className="eyebrow mono">Learn Hub</p>
          <h1 className="mono">
            学习入口
            <span>How things work</span>
          </h1>
          <p className="hero-sub">
            这里收集已经写好的交互教程。先从现有课题开始，之后会陆续加入技术、生活、历史、心理等方向。
          </p>
          <a className="start tint" href="#topics">
            <span className="mono">
              <b>$</b> open topic --interactive
            </span>
            <strong className="mono">挑选课题 →</strong>
          </a>
          <a className="cue mono" href="#topics">
            Scroll to topics <ArrowDown size={14} aria-hidden />
          </a>
        </div>
      </header>

      <main id="topics" className="hub-main">
        <Reveal className="hub-toolbar card">
          <label className="hub-search">
            <Search size={16} aria-hidden />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="搜索课题、标签或分类"
              aria-label="搜索课题"
            />
          </label>
          <div className="chips" role="group" aria-label="按分类筛选">
            <Toggle on={category === 'all'} onClick={() => setCategory('all')}>
              全部
            </Toggle>
            {liveCategories.map((c) => (
              <Toggle key={c.id} on={category === c.id} onClick={() => setCategory(c.id)} accent="cyan">
                {c.label}
              </Toggle>
            ))}
          </div>
        </Reveal>

        {liveCategories
          .filter((c) => category === 'all' || category === c.id)
          .map((c) => {
            const items = visible.filter((t) => t.category === c.id);
            if (items.length === 0) return null;
            return (
              <Reveal key={c.id} className="hub-group">
                <h2 className="mono hub-group-title">{c.label}</h2>
                <div className="hub-grid">
                  {items.map((t) => (
                    <a key={t.slug} className="topic-card tint" href={topicPath(t.slug)} style={tone('mint')}>
                      <p className="eyebrow mono">{categoryLabel(t.category)}</p>
                      <h3 className="mono">{t.title}</h3>
                      <p>{t.summary}</p>
                      <p className="topic-tags mono">{t.tags.join(' · ')}</p>
                      <strong className="mono mint-text">打开课题 →</strong>
                    </a>
                  ))}
                </div>
              </Reveal>
            );
          })}

        {visible.length === 0 && (
          <p className="hub-empty muted">没有匹配的课题。试试别的关键词，或切回「全部」。</p>
        )}
      </main>

      <footer className="footer mono">
        <p>只列出已经写好的课题。新分类会在有内容后出现。</p>
        <p>learn.hewitt99.cn · hub ready</p>
      </footer>
    </>
  );
}
