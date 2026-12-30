import { useMemo, useState } from 'react';
import { Scissors, Space, Type } from 'lucide-react';
import { Analogy, Code, Segmented, Stat, Tiles, type LessonDef } from '../../ui';
import { reverseWordsInPlace, reverseWordsInPlaceSteps, reverseWordsSplit } from './solve';

const PRESETS = {
  'the sky is blue': 'the sky is blue',
  '  hello world  ': '  hello world  ',
  'a good   example': 'a good   example',
  hello: 'hello',
} as const;
type Preset = keyof typeof PRESETS;

function Chars({ chars }: { chars: string[] }) {
  return (
    <div className="algo-chars" aria-label="当前字符">
      {chars.map((ch, i) => (
        <span key={`${i}-${ch}`} className={`algo-ch mono ${ch === ' ' ? 'sp' : ''}`}>
          {ch === ' ' ? '␣' : ch}
        </span>
      ))}
    </div>
  );
}

function ProblemWidget() {
  const [preset, setPreset] = useState<Preset>('  hello world  ');
  const input = PRESETS[preset];
  const output = reverseWordsSplit(input);
  return (
    <>
      <Segmented label="样例" value={preset} options={Object.keys(PRESETS) as Preset[]} onChange={setPreset} />
      <div className="split">
        <div className="stack">
          <p className="control-label mono">input s</p>
          <Chars chars={[...input]} />
        </div>
        <div className="stack">
          <p className="control-label mono">expected</p>
          <Chars chars={[...output]} />
        </div>
      </div>
      <div className="grid cols-3 stats">
        <Stat label="leading/trailing" value={/^\s|\s$/.test(input) ? 'yes' : 'no'} accent="amber" />
        <Stat label="multi spaces" value={/\s{2,}/.test(input.trim()) ? 'yes' : 'no'} accent="cyan" />
        <Stat label="words" value={output ? output.split(' ').length : 0} accent="mint" />
      </div>
    </>
  );
}

function SplitWidget() {
  const [preset, setPreset] = useState<Preset>('a good   example');
  const [step, setStep] = useState(0);
  const input = PRESETS[preset];
  const trimmed = input.trim();
  const words = trimmed.split(/\s+/).filter(Boolean);
  const reversed = [...words].reverse();
  const joined = reversed.join(' ');
  const frames = [
    { label: 'trim', view: trimmed || '(empty)', note: '去掉首尾空格。' },
    { label: 'split', view: JSON.stringify(words), note: '按一段或多段空白切开，得到单词数组。' },
    { label: 'reverse', view: JSON.stringify(reversed), note: '反转数组，单词顺序对调。' },
    { label: 'join', view: joined, note: '用单个空格拼回去。' },
  ];
  const current = frames[Math.min(step, frames.length - 1)];

  return (
    <>
      <Segmented
        label="样例"
        value={preset}
        options={Object.keys(PRESETS) as Preset[]}
        onChange={(v) => {
          setPreset(v);
          setStep(0);
        }}
      />
      <div className="toolbar">
        <button type="button" className="btn primary" disabled={step >= frames.length - 1} onClick={() => setStep((s) => s + 1)}>
          下一步
        </button>
        <span className="mono small muted">
          {Math.min(step + 1, frames.length)}/{frames.length} · {current.label}
        </span>
      </div>
      <p className="hint">{current.note}</p>
      <Code title="split-reverse-join" lines={frames.map((f, i) => ({ text: `${f.label.padEnd(8)} ${f.view}`, mark: i === step ? 'mint' : i < step ? 'dim' : undefined }))} />
      <Stat label="result" value={step >= 3 ? joined : '…'} accent="mint" />
    </>
  );
}

function InplaceWidget() {
  const [preset, setPreset] = useState<Preset>('  hello world  ');
  const steps = useMemo(() => reverseWordsInPlaceSteps(PRESETS[preset]), [preset]);
  const [step, setStep] = useState(0);
  const current = steps[Math.min(step, steps.length - 1)];

  return (
    <>
      <Segmented
        label="样例"
        value={preset}
        options={Object.keys(PRESETS) as Preset[]}
        onChange={(v) => {
          setPreset(v);
          setStep(0);
        }}
      />
      <div className="toolbar">
        <button type="button" className="btn primary" disabled={step >= steps.length - 1} onClick={() => setStep((s) => s + 1)}>
          下一步
        </button>
        <span className="mono small muted">
          {Math.min(step + 1, steps.length)}/{steps.length} · {current.label}
        </span>
      </div>
      <p className="hint">{current.note}</p>
      <Chars chars={current.chars} />
      <Code
        title="in-place sketch"
        code={`reverse(s, 0, n - 1);          // 整体反转\nfor each word: reverse(word);  // 逐词反转\ncleanSpaces(s);                // 清理空格`}
      />
      <Stat label="result" value={step >= steps.length - 1 ? current.chars.join('') : '…'} accent="cyan" />
    </>
  );
}

function CompareWidget() {
  const [preset, setPreset] = useState<Preset>('the sky is blue');
  const input = PRESETS[preset];
  const a = reverseWordsSplit(input);
  const b = reverseWordsInPlace(input);
  return (
    <>
      <Segmented label="样例" value={preset} options={Object.keys(PRESETS) as Preset[]} onChange={setPreset} />
      <div className="grid cols-2 stats">
        <Stat label="split / join" value={a || '(empty)'} accent="mint" />
        <Stat label="in-place" value={b || '(empty)'} accent="cyan" />
      </div>
      <Code
        title="complexity"
        lines={[
          { text: 'split + reverse + join : time O(n), extra space O(n)' },
          { text: 'in-place reverse       : time O(n), extra space O(1)  // 若字符串可变' },
          { text: 'JavaScript string 不可变，原地写法通常先转成 char array。' },
        ]}
      />
    </>
  );
}

export const problemLesson: LessonDef = {
  id: 'rw-problem',
  title: '先看清题意和',
  keyword: '边界',
  accent: 'coral',
  summary: '给你一个字符串 s，把单词顺序反过来。单词之间最后只能留一个空格，首尾空格都要去掉。',
  concept: (
    <Tiles
      items={[
        { icon: Type, label: 'Word', text: '单词是一段连续的非空格字符。', accent: 'cyan' },
        { icon: Space, label: 'Spaces', text: '首尾空格、单词之间的多个空格，输出里都不能留下。', accent: 'amber' },
        { icon: Scissors, label: 'Single word', text: '只有一个单词时，结果就是去掉首尾空格后的它自己。', accent: 'mint' },
      ]}
    />
  ),
  widgetTitle: '切换样例，对照输入和期望输出',
  Widget: ProblemWidget,
  takeaway: {
    lead: 'Problem',
    accent: 'coral',
    text: '输出只关心单词的相反顺序，以及单词之间恰好一个空格。',
  },
};

export const splitLesson: LessonDef = {
  id: 'rw-split',
  title: '常规做法：拆分、反转、',
  keyword: '拼接',
  accent: 'mint',
  summary: '最直观的写法是 trim、按空白 split、reverse、再用一个空格 join。额外空间是 O(n)。',
  concept: (
    <Analogy icon={Scissors} label="先拆成单词卡片" accent="mint">
      空白只是分隔符。先把单词收集起来，再倒着排回去，就不用在原字符串上挪字符。
    </Analogy>
  ),
  widgetTitle: '分步走完 split / reverse / join',
  Widget: SplitWidget,
  takeaway: {
    lead: 'Split',
    text: '面试里先写出这个版本通常没问题。若追问 O(1) extra space，再换成原地反转。',
  },
};

export const inplaceLesson: LessonDef = {
  id: 'rw-inplace',
  title: '原地思路：整体反转、逐词反转、',
  keyword: '清理空格',
  accent: 'cyan',
  summary: '如果字符串可以改，就先整体反转，再把每个单词反转回来，最后用双指针把空格收干净。',
  concept: (
    <Tiles
      items={[
        { icon: Type, label: 'Reverse all', text: '整体反转后，单词顺序已经对了，但字母是反的。', accent: 'cyan' },
        { icon: Scissors, label: 'Reverse words', text: '再把每个单词内部反转，字母顺序恢复。', accent: 'amber' },
        { icon: Space, label: 'Clean spaces', text: '跳过多余空格，单词之间只写回一个空格。', accent: 'mint' },
      ]}
    />
  ),
  widgetTitle: '按步骤看原地反转',
  Widget: InplaceWidget,
  takeaway: {
    lead: 'In-place',
    accent: 'cyan',
    text: '三步都只扫常数遍。时间仍是 O(n)，额外空间可以做到 O(1)。JavaScript 里通常先把字符串转成数组来模拟。',
  },
};

export const compareLesson: LessonDef = {
  id: 'rw-compare',
  title: '两种写法对照：',
  keyword: '复杂度',
  accent: 'amber',
  summary: '两种做法结果相同。差别在额外空间，以及字符串能不能原地修改。',
  concept: (
    <Analogy icon={Type} label="先正确，再收紧空间" accent="amber">
      split 版本更好写。原地版本展示你会处理字符数组、双指针和空白边界。
    </Analogy>
  ),
  widgetTitle: '同一输入，两种解法对答案',
  Widget: CompareWidget,
  takeaway: {
    lead: 'Remember',
    accent: 'amber',
    text: '先保证边界正确：首尾空格、多个空格、单个单词。再根据题目是否要求 O(1) extra space 选择写法。',
  },
};
