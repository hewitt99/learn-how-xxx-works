export function reverseWordsSplit(s: string): string {
  return s.trim().split(/\s+/).filter(Boolean).reverse().join(' ');
}

export type inplaceStep = {
  label: string;
  chars: string[];
  note: string;
};

function reverseRange(chars: string[], left: number, right: number) {
  while (left < right) {
    [chars[left], chars[right]] = [chars[right], chars[left]];
    left += 1;
    right -= 1;
  }
}

/** Teaching model of the in-place approach. JS strings are immutable, so we work on a char array. */
export function reverseWordsInPlaceSteps(input: string): inplaceStep[] {
  const chars = [...input];
  const steps: inplaceStep[] = [{ label: 'start', chars: [...chars], note: '先把字符串看成可改的字符数组。' }];

  reverseRange(chars, 0, chars.length - 1);
  steps.push({ label: 'reverse all', chars: [...chars], note: '整体反转。单词顺序对了，但每个单词内部也反了。' });

  let i = 0;
  while (i < chars.length) {
    while (i < chars.length && chars[i] === ' ') i += 1;
    if (i >= chars.length) break;
    let j = i;
    while (j < chars.length && chars[j] !== ' ') j += 1;
    reverseRange(chars, i, j - 1);
    steps.push({
      label: `reverse word`,
      chars: [...chars],
      note: `把下标 ${i}..${j - 1} 这段单词再反转回来。`,
    });
    i = j;
  }

  const compact: string[] = [];
  let pendingSpace = false;
  for (const ch of chars) {
    if (ch === ' ') {
      pendingSpace = compact.length > 0;
      continue;
    }
    if (pendingSpace) compact.push(' ');
    pendingSpace = false;
    compact.push(ch);
  }
  steps.push({
    label: 'clean spaces',
    chars: compact,
    note: '去掉首尾空格，并把单词之间收成一个空格。',
  });
  return steps;
}

export function reverseWordsInPlace(s: string): string {
  const steps = reverseWordsInPlaceSteps(s);
  return steps[steps.length - 1]?.chars.join('') ?? '';
}
