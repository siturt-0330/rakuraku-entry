import type { Profile } from './types';
import { SAYS_NONE } from './values';

/*
 * 設問の「答える人」の指定を読む。
 *
 *   「理系の方にお伺いします」「院生のみ回答」「【理系の方のみ】」「対象：大学院生」 … その人だけが答える
 *   「文系の方は回答不要です」                                                    … その人は答えない
 *   「大学院生以外の方は回答不要です」                                            … 大学院生だけが答える
 *
 * 対象の人（「理系」「大学院生」「既卒」など）を取り出し、プロフィールに当てはまるかを見る。
 * 知らない人の指定（「〇〇部に所属の方」）は判定しない（ほかの判定に任せる）。
 */

/** 対象の人の前の区切り。ここから後ろの言葉が対象の人 */
const BOUNDARY = /[。！？!?\s※()（）【】\[\]:：、,]/;
/** 対象の人を受ける言い回し（人を指す言葉で終わる） */
const PERSON = '(?:の方々|の方|の皆様|の皆さま|の学生|の人|方|者)';
const POSITIVE = [
  // 「〇〇の方にお伺いします」「〇〇の方へ」
  new RegExp(`${PERSON}?(?:に|へ)(?:お|ご)?(?:伺|うかが|聞|尋|質問)|${PERSON}へ(?=[。\\s】]|$)`, 'g'),
  // 「〇〇の方のみ」「院生だけ」
  // 「理系だけでなく文系も」「理系のみならず」は対象を決めていない
  new RegExp(`${PERSON}?(?:のみ(?!なら)|だけ(?!で(?:は)?なく)|限定|に限り)`, 'g'),
];
const NEGATIVE = new RegExp(`${PERSON}?は(?:ご)?(?:回答|記入|入力)?(?:は)?(?:不要|必要(?:ありません|ない|ございません)|結構|しないで|せず|省略|スキップ)`, 'g');
const TARGET_LABEL = /対象(?:者)?[:：]\s*/g;

/** 対象の人の言葉と、プロフィールが当てはまるか。上から順に、長い言葉を先に見る */
const isGrad = (p: Profile) => p.schoolType.startsWith('大学院');
const foreignSchool = (p: Profile) => /海外|外国/.test(p.schoolType);
const graduated = (p: Profile) => p.graduationStatus === 'graduated';
const GROUPS: [RegExp, (p: Profile) => boolean][] = [
  [/全員|皆様|皆さま|すべての方|全ての方|どなたでも/, () => true],
  [/外国人留学生|留学生|外国籍|外国人/, (p) => !!p.nationality && !/日本/.test(p.nationality)],
  [/日本国籍/, (p) => !p.nationality || /日本/.test(p.nationality)],
  [/(?:海外|国外|外国)の?(?:大学|学校|教育機関)/, foreignSchool],
  [/国内の?(?:大学|学校)/, (p) => !foreignSchool(p)],
  [/博士(?:後期)?(?:課程)?|ドクター/, (p) => p.schoolType === '大学院（博士）'],
  [/修士(?:課程)?|博士前期(?:課程)?|マスター/, (p) => p.schoolType === '大学院（修士）'],
  [/大学院生?|院生/, isGrad],
  [/短期大学|短大/, (p) => /短/.test(p.schoolType)],
  [/高等専門学校|高専/, (p) => /高専|高等専門/.test(p.schoolType)],
  [/専門学校/, (p) => /専門学校/.test(p.schoolType)],
  [/学部生|学士課程|大学生|学部|大学/, (p) => p.schoolType === '大学'],
  [/理系/, (p) => p.bunri === '理系'],
  [/文系/, (p) => p.bunri === '文系'],
  [/既卒|卒業(?:され|し)た|卒業済|社会人/, graduated],
  [/卒業見込|卒業予定|修了見込|修了予定|新卒|在学中/, (p) => !graduated(p)],
  [/留学(?:経験|した|された|中|歴)/, (p) => !!p.studyAbroad && !SAYS_NONE.test(p.studyAbroad.normalize('NFKC'))],
  [/編入/, () => false],
];
const ANY_GROUP = new RegExp(GROUPS.map(([re]) => re.source).join('|'), 'g');
/** ほかの設問の答えで決まる対象（「上記で『有』と回答された方」）。どの答えをしたかはプロフィールにない */
const DEPENDS = /(?:選択|回答|答え|チェック)(?:さ?れた|した)|を選ん|に該当|と答え/;

/**
 * 条件の言葉にいちばん近い人の言葉と、その始まり。「大学生・大学院生の方」のように「・」「または」でつながっていればどれも。
 * 前の見出しとつながって読める「学部・研究科名理系の方」の「学部」は対象ではない
 */
function personRun(who: string): { words: string[]; start: number } {
  if (DEPENDS.test(who)) return { words: [], start: Math.max(0, who.search(/上記|前の|前問|上の|[「『]/)) };
  const all = [...who.matchAll(ANY_GROUP)];
  const words: string[] = [];
  let start = who.length;
  for (let i = all.length - 1; i >= 0; i--) {
    const m = all[i]!;
    const next = all[i + 1];
    const gap = next ? who.slice(m.index + m[0].length, next.index) : who.slice(m.index + m[0].length);
    if (next && !/^(の方)?([・、,/／]|または|及び|および|もしくは|や|か|と)$/.test(gap)) break;
    // 人の言葉のあとに別の見出し（「学部・研究科名」）が続くなら、その人は対象ではない
    if (!next && /[名・]/.test(gap)) break;
    words.unshift(m[0]);
    start = m.index;
  }
  return { words, start: words.length ? start : 0 };
}

/** 対象の人の言葉がプロフィールに当てはまるか。知らない人なら undefined */
function matches(who: string, p: Profile): boolean | undefined {
  // 「上記で『大学院』を選択された方」は、かっこの中の答えで決まる。かっこの中に人の言葉がなければ、ほかの設問の答え次第
  if (DEPENDS.test(who)) {
    const quoted = [...who.matchAll(/[「『"]([^」』"]+)[」』"]/g)].map((m) => m[1]).join('・');
    return quoted ? (matches(quoted, p) ?? false) : false;
  }
  const { words } = personRun(who);
  if (words.length) return words.some((w) => GROUPS.find(([re]) => new RegExp(`^(?:${re.source})$`).test(w))![1](p));
  return undefined;
}

interface Target {
  who: string;
  /** その人だけが答える（false ならその人は答えない） */
  only: boolean;
  /** 文の中の位置（読み飛ばすため） */
  from: number;
  to: number;
}

/** 区切りから anchor の手前までの言葉 */
function before(text: string, at: number): { who: string; from: number } {
  let from = at;
  while (from > 0 && at - from < 30 && !BOUNDARY.test(text[from - 1]!)) from--;
  return { who: text.slice(from, at), from };
}

/** 対象の人の文の終わり（「。」「】」、つながって読めた次の見出しの手前の空白） */
function sentenceEnd(text: string, at: number): number {
  const m = /[。】]|\s/.exec(text.slice(at));
  return m ? at + m.index + (m[0].trim() ? 1 : 0) : text.length;
}

export function findTargets(text: string): Target[] {
  const out: Target[] = [];
  const add = (re: RegExp, only: boolean) => {
    for (const m of text.matchAll(re)) {
      const { who, from } = before(text, m.index);
      // 人を指す言葉が付かない「のみ」（「大学名のみ」「全角のみ」）は対象の人ではない
      if (!/[方者人様]/.test(m[0]) && !/(生|系|者|方|員)$/.test(who)) continue;
      if (!who) continue;
      // 「大学院生以外の方は回答不要」は大学院生だけ
      const except = /以外$/.test(who);
      // 消すのは人の言葉から（「学部・研究科名理系の方に」の「学部・研究科名」は残す）
      const start = personRun(who).start;
      out.push({ who: who.replace(/以外$/, ''), only: except ? !only : only, from: from + start, to: sentenceEnd(text, m.index) });
    }
  };
  for (const re of POSITIVE) add(re, true);
  add(NEGATIVE, false);
  for (const m of text.matchAll(TARGET_LABEL)) {
    const at = m.index + m[0].length;
    let to = at;
    while (to < text.length && to - at < 30 && !BOUNDARY.test(text[to]!)) to++;
    if (to > at) out.push({ who: text.slice(at, to), only: true, from: m.index, to: sentenceEnd(text, to) });
  }
  return out;
}

/**
 * 答える人の指定に、本人が当てはまらない。
 * 当てはまる・指定がない・知らない人の指定なら false
 */
export function notForMe(text: string, p: Profile): boolean {
  return findTargets(text).some(({ who, only }) => {
    const m = matches(who, p);
    return m !== undefined && m !== only;
  });
}

/** 見出しから答える人の指定を除いた文（「学部名 大学に在籍している方にお伺いします。」→「学部名」）。判定の分かる指定だけ除く */
export function stripTargets(text: string): string {
  const known = new RegExp(ANY_GROUP.source);
  const spans = findTargets(text)
    .filter(({ who }) => known.test(who) || DEPENDS.test(who))
    .sort((a, b) => b.from - a.from);
  let t = text;
  let limit = text.length;
  for (const { from, to } of spans) {
    if (from >= limit) continue;
    t = t.slice(0, from) + ' ' + t.slice(Math.min(to, limit));
    limit = from;
  }
  return t;
}
