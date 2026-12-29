import { useState } from 'react';
import { Fingerprint, HardDrive, Send, Timer } from 'lucide-react';
import { Code, Segmented, Stat, Tiles, fmtKB, tone, type Accent, type LessonDef } from '../ui';

type FileId = 'app' | 'vendor' | 'styles';
const FILES: { id: FileId; ext: string; kb: number }[] = [
  { id: 'app', ext: 'js', kb: 120 },
  { id: 'vendor', ext: 'js', kb: 480 },
  { id: 'styles', ext: 'css', kb: 60 },
];
type Rev = Record<FileId, number>;
const R0: Rev = { app: 1, vendor: 1, styles: 1 };

const MODES = ['name', 'hash', 'contenthash'] as const;
type Mode = (typeof MODES)[number];

function h(s: string) {
  let x = 2166136261;
  for (const c of s) x = Math.imul(x ^ c.charCodeAt(0), 16777619) >>> 0;
  return x.toString(16).padStart(8, '0');
}

function filename(mode: Mode, id: FileId, ext: string, rev: Rev) {
  if (mode === 'name') return `${id}.${ext}`;
  const tag = mode === 'hash' ? h(`b${rev.app}.${rev.vendor}.${rev.styles}`) : h(`${id}${rev[id]}`);
  return `${id}.${tag}.${ext}`;
}

type Result = { id: FileId; name: string; status: 'download' | 'hit' | 'stale'; kb: number };
const STATUS: Record<Result['status'], Accent> = { download: 'cyan', hit: 'mint', stale: 'coral' };

function Widget() {
  const [mode, setMode] = useState<Mode>('name');
  const [draft, setDraft] = useState<Rev>(R0);
  const [live, setLive] = useState<Rev>(R0);
  const [cache, setCache] = useState<Record<string, number>>({});
  const [result, setResult] = useState<Result[] | null>(null);
  const [deploys, setDeploys] = useState(0);

  const dirty = FILES.some((f) => draft[f.id] !== live[f.id]);

  const pickMode = (m: Mode) => {
    setMode(m);
    setCache({});
    setResult(null);
  };

  const visit = () => {
    const next = { ...cache };
    const res = FILES.map((f): Result => {
      const name = filename(mode, f.id, f.ext, live);
      const cached = next[name];
      if (cached === undefined) {
        next[name] = live[f.id];
        return { id: f.id, name, status: 'download', kb: f.kb };
      }
      return { id: f.id, name, status: cached === live[f.id] ? 'hit' : 'stale', kb: 0 };
    });
    setCache(next);
    setResult(res);
  };

  const pattern = mode === 'name' ? '[name].js' : `[name].[${mode}].js`;
  const code = [
    `output: { filename: '${pattern}' }`,
    '',
    ...FILES.map((f) => `// ${filename(mode, f.id, f.ext, live)}  rev ${live[f.id]}`),
    '',
    '// response headers',
    'index.html  Cache-Control: no-cache',
    'assets      Cache-Control: max-age=31536000, immutable',
  ].join('\n');

  return (
    <>
      <Segmented label="Filename" value={mode} options={MODES} onChange={pickMode} />
      <div className="toolbar">
        {FILES.map((f) => (
          <button key={f.id} type="button" className="btn" onClick={() => setDraft({ ...draft, [f.id]: draft[f.id] + 1 })}>
            修改 {f.id}
            {draft[f.id] !== live[f.id] && <span className="amber-text"> •</span>}
          </button>
        ))}
        <button
          type="button"
          className="btn primary"
          disabled={!dirty}
          onClick={() => {
            setLive(draft);
            setDeploys(deploys + 1);
            setResult(null);
          }}
        >
          <Send size={14} aria-hidden /> Deploy
        </button>
        <button type="button" className="btn cyan" onClick={visit}>
          Visit site
        </button>
      </div>
      <p className="hint">先 Visit 一次填充缓存，再修改 app 并 Deploy，然后再次 Visit。Release #{deploys}</p>
      <div className="split">
        <Code title="build output" code={code} />
        <div className="browser">
          <div className="browser-bar mono">Browser HTTP cache</div>
          <div className="cache-list">
            {result ? (
              result.map((r) => (
                <div key={r.id} className="cache-row tint mono" style={tone(STATUS[r.status])}>
                  <span className="cache-file">{r.name}</span>
                  <strong className="accent-text">{r.status.toUpperCase()}</strong>
                </div>
              ))
            ) : (
              <p className="muted small pad">点击 Visit site 查看每个文件的去向。</p>
            )}
          </div>
        </div>
      </div>
      {result && (
        <>
          <p className="small muted">
            {result.some((r) => r.status === 'stale')
              ? '文件名没变，浏览器继续使用旧缓存，用户看不到新版本。'
              : mode === 'hash' && result.every((r) => r.status === 'download') && deploys > 0
                ? '整个构建共用一个 hash，任何改动都会让所有文件失效。'
                : mode === 'contenthash'
                  ? '每个文件按自己的内容生成 hash，只有改过的文件需要重新下载。'
                  : '没有变化时，缓存命中，几乎不消耗流量。'}
          </p>
          <div className="grid cols-3 stats">
            <Stat label="transferred" value={fmtKB(result.reduce((s, r) => s + r.kb, 0))} accent="cyan" />
            <Stat label="cache hits" value={result.filter((r) => r.status === 'hit').length} />
            <Stat label="stale" value={result.filter((r) => r.status === 'stale').length} accent={result.some((r) => r.status === 'stale') ? 'coral' : 'mint'} />
          </div>
        </>
      )}
    </>
  );
}

export const caching: LessonDef = {
  id: 'caching',
  title: '长期缓存与',
  keyword: 'Content Hash',
  accent: 'amber',
  summary: '把文件内容的指纹写进文件名，就能放心地给静态资源设置很长的缓存时间。',
  concept: (
    <Tiles
      items={[
        { icon: HardDrive, label: 'HTTP Cache', text: '浏览器保存旧响应，回访时直接从本地读取。', accent: 'cyan' },
        { icon: Fingerprint, label: 'contenthash', text: '由单个文件的内容算出。内容不变，名字就不变。', accent: 'amber' },
        { icon: Timer, label: 'immutable', text: '告诉浏览器这个 URL 的内容永远不会变，无需重新验证。', accent: 'mint' },
      ]}
    />
  ),
  widgetTitle: '发布一个新版本',
  Widget,
  takeaway: {
    lead: 'Why this matters',
    accent: 'amber',
    text: 'HTML 始终重新验证，带 contenthash 的资源长期缓存。发布新版本时，用户只会下载真正变了的那部分。',
  },
};
