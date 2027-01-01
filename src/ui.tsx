import { Fragment, useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { RotateCcw, type LucideIcon } from 'lucide-react';

export type Accent = 'mint' | 'cyan' | 'amber' | 'coral' | 'violet' | 'gray';

export function tone(accent: Accent, extra?: CSSProperties): CSSProperties {
  return { '--accent': `var(--${accent})`, ...extra } as CSSProperties;
}

export function Reveal({ children, className = '' }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (!('IntersectionObserver' in window)) {
      setShown(true);
      return;
    }
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setShown(true);
          io.disconnect();
        }
      },
      { threshold: 0.08 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div ref={ref} className={`reveal ${shown ? 'is-shown' : ''} ${className}`}>
      {children}
    </div>
  );
}

export type LessonDef = {
  id: string;
  title: string;
  keyword: string;
  accent: Accent;
  summary: string;
  concept: ReactNode;
  widgetTitle: string;
  Widget: () => ReactNode;
  takeaway: { lead: string; text: ReactNode; accent?: Accent };
};

export function Lesson({ def, index }: { def: LessonDef; index: number }) {
  const [run, setRun] = useState(0);
  const { Widget } = def;
  return (
    <section id={`layer-${index}`} className="lesson" aria-labelledby={`${def.id}-title`}>
      <Reveal className="lesson-head">
        <p className="eyebrow mono" style={tone(def.accent)}>
          {String(index + 1).padStart(2, '0')} // {def.keyword}
        </p>
        <h2 id={`${def.id}-title`} className="mono">
          {def.title}
          {def.title.endsWith('：') ? '' : ' '}
          <span style={{ color: `var(--${def.accent})` }}>{def.keyword}</span>
        </h2>
        <p className="summary">{def.summary}</p>
      </Reveal>
      <Reveal className="card">{def.concept}</Reveal>
      <Reveal className="widget">
        <div className="widget-head">
          <h3 className="mono">
            <span className="mint-text">试一试：</span>
            {def.widgetTitle}
          </h3>
          <button type="button" className="btn reset" onClick={() => setRun((r) => r + 1)} data-testid="reset">
            <RotateCcw size={14} aria-hidden /> Reset
          </button>
        </div>
        <div className="card widget-body" data-widget={def.id}>
          <Fragment key={run}>
            <Widget />
          </Fragment>
        </div>
      </Reveal>
      <Reveal>
        <div className="callout tint" style={tone(def.takeaway.accent ?? 'mint')}>
          <strong className="mono">{def.takeaway.lead}:</strong> {def.takeaway.text}
        </div>
      </Reveal>
    </section>
  );
}

export type TileDef = { icon: LucideIcon; label: string; text: ReactNode; accent?: Accent };

export function Tiles({ items }: { items: TileDef[] }) {
  return (
    <div className={`grid cols-${items.length}`}>
      {items.map(({ icon: Icon, label, text, accent = 'cyan' }) => (
        <div key={label} className="tile tint" style={tone(accent)}>
          <Icon size={20} className="accent-text" aria-hidden />
          <h4 className="mono accent-text">{label}</h4>
          <p>{text}</p>
        </div>
      ))}
    </div>
  );
}

export function Analogy({ icon: Icon, label, accent = 'cyan', children }: { icon: LucideIcon; label: string; accent?: Accent; children: ReactNode }) {
  return (
    <div className="analogy tint" style={tone(accent)}>
      <div className="analogy-icon">
        <Icon size={28} className="accent-text" aria-hidden />
      </div>
      <div>
        <h4 className="mono accent-text">Think: {label}</h4>
        <p>{children}</p>
      </div>
    </div>
  );
}

const TOKEN =
  /(\/\/[^\n]*|<!--[\s\S]*?-->|\/\*[\s\S]*?\*\/)|('(?:[^'\\\n]|\\.)*'|"(?:[^"\\\n]|\\.)*"|`(?:[^`\\]|\\.)*`)|(<\/?[\w-]+|\/?>)|\b(import|export|from|const|let|var|function|return|new|async|await|default|if|else|true|false|require|module)\b|\b(\d+(?:\.\d+)?(?:kb|ms|s|MB)?)\b/g;

function highlight(code: string): ReactNode[] {
  const out: ReactNode[] = [];
  let last = 0;
  const re = new RegExp(TOKEN.source, 'g');
  let m: RegExpExecArray | null;
  while ((m = re.exec(code))) {
    if (m.index > last) out.push(code.slice(last, m.index));
    const cls = m[1] ? 'tk-c' : m[2] ? 'tk-s' : m[3] ? 'tk-t' : m[4] ? 'tk-k' : 'tk-n';
    out.push(
      <span key={m.index} className={cls}>
        {m[0]}
      </span>,
    );
    last = m.index + m[0].length;
  }
  out.push(code.slice(last));
  return out;
}

export type CodeLine = { text: string; mark?: Accent | 'dim' };

export function Code({ title, code, lines }: { title: string; code?: string; lines?: CodeLine[] }) {
  const rows = lines ?? (code ?? '').split('\n').map((text): CodeLine => ({ text }));
  return (
    <div className="code">
      <div className="code-bar mono">
        <span className="dots" aria-hidden>
          <i />
          <i />
          <i />
        </span>
        {title}
      </div>
      <pre data-testid="code">
        {rows.map((l, i) => (
          <span
            key={i}
            className={`code-line ${l.mark === 'dim' ? 'dim' : l.mark ? 'marked' : ''}`}
            style={l.mark && l.mark !== 'dim' ? tone(l.mark) : undefined}
          >
            {l.text ? highlight(l.text) : '\u00a0'}
          </span>
        ))}
      </pre>
    </div>
  );
}

export function Toggle({
  on,
  onClick,
  children,
  accent = 'mint',
  disabled,
}: {
  on: boolean;
  onClick: () => void;
  children: ReactNode;
  accent?: Accent;
  disabled?: boolean;
}) {
  return (
    <button type="button" className={`chip ${on ? 'on' : ''}`} style={tone(accent)} aria-pressed={on} onClick={onClick} disabled={disabled}>
      {children}
    </button>
  );
}

export function Segmented<T extends string>({
  label,
  value,
  options,
  onChange,
  accent = 'cyan',
}: {
  label: string;
  value: T;
  options: readonly T[];
  onChange: (v: T) => void;
  accent?: Accent;
}) {
  return (
    <div className="control">
      <span className="control-label mono">{label}</span>
      <div className="chips" role="group" aria-label={label}>
        {options.map((o) => (
          <Toggle key={o} on={o === value} onClick={() => onChange(o)} accent={accent}>
            {o}
          </Toggle>
        ))}
      </div>
    </div>
  );
}

export function Stat({ label, value, accent = 'mint' }: { label: string; value: ReactNode; accent?: Accent }) {
  return (
    <div className="stat tint" style={tone(accent)}>
      <span className="mono">{label}</span>
      <strong className="mono accent-text">{value}</strong>
    </div>
  );
}

export function Meter({ value, max, accent, budget }: { value: number; max: number; accent: Accent; budget?: number }) {
  return (
    <div className="meter" style={tone(accent)}>
      <div style={{ width: `${Math.min(100, (value / max) * 100)}%` }} />
      {budget !== undefined && <i style={{ left: `${(budget / max) * 100}%` }} />}
    </div>
  );
}

export type Bar = { name: string; start: number; dur: number; accent: Accent; note?: string };

export function Waterfall({ bars, marker, scale }: { bars: Bar[]; marker?: { at: number; label: string }; scale?: number }) {
  const end = scale ?? Math.max(...bars.map((b) => b.start + b.dur), marker?.at ?? 0);
  return (
    <div className="waterfall" data-testid="waterfall">
      {bars.map((b) => (
        <div className="wf-row" key={b.name} style={tone(b.accent)}>
          <span className="wf-name mono">{b.name}</span>
          <div className="wf-track">
            <div className="wf-bar" style={{ left: `${(b.start / end) * 100}%`, width: `${Math.max(1, (b.dur / end) * 100)}%` }} />
          </div>
          <span className="wf-note mono">{b.note ?? `${Math.round(b.dur)}ms`}</span>
        </div>
      ))}
      {marker && (
        <div className="wf-row marker">
          <span className="wf-name mono">{marker.label}</span>
          <div className="wf-track">
            <div className="wf-mark" style={{ left: `${Math.min(99.5, (marker.at / end) * 100)}%` }} />
          </div>
          <span className="wf-note mono">{Math.round(marker.at)}ms</span>
        </div>
      )}
    </div>
  );
}

export const fmtKB = (kb: number) => (kb >= 1024 ? `${(kb / 1024).toFixed(2)} MB` : `${Math.round(kb)} KB`);
export const fmtMs = (ms: number) => (ms >= 1000 ? `${(ms / 1000).toFixed(2)} s` : `${Math.round(ms)} ms`);

export function toggleIn<T>(list: T[], item: T): T[] {
  return list.includes(item) ? list.filter((x) => x !== item) : [...list, item];
}

export type Crumb = { label: string; href?: string };

/** In-flow trail back to parent pages. The last item is the current page. */
export function Crumbs({ items }: { items: Crumb[] }) {
  return (
    <nav className="crumbs mono" aria-label="面包屑">
      <ol>
        {items.map((item, i) => {
          const last = i === items.length - 1;
          return (
            <li key={`${item.label}-${i}`}>
              {i > 0 && (
                <span className="crumbs-sep" aria-hidden>
                  /
                </span>
              )}
              {item.href && !last ? <a href={item.href}>{item.label}</a> : <span aria-current={last ? 'page' : undefined}>{item.label}</span>}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
