import type { ScannedField } from './extract';
import type { FieldKey } from './fieldKeys';
import { norm } from './japanese';
import type { Classification } from './rules';

/*
 * 見出しの言葉だけ見れば項目そのものに読めるが、本人のプロフィールにはない欄。
 * 「携帯電話の機種」のような別のものを聞く見出しは asks.ts が止めるので、ここに言葉を足さない。
 * ここに置くのは、asks.ts では分からないものだけ：
 * - 区切りの見出しで持ち主が変わる欄（「同伴者」の下の氏名）
 * - 見出しが項目の言葉だけでできている、本人確認の番号・応募先以外の会社
 * - 文で書かれる「現住所と同じ」のチェック（asks.ts は見ない）
 */

/** [欄の見出し, 止める項目（省くとすべて）] */
const NOT_MINE: [RegExp, RegExp?][] = [
  [/(マイナンバー|個人番号|パスポート|旅券|在留カード|免許証)の?(番号)?$|口座番号|カード番号|セキュリティコード|受験番号/],
  [/(passport|bank account|student id|card) ?(number|no\b)/],
  [/併願|選考中の(会社|企業)|内定先/, /^current/],
  [/会場|同居|家族が住|同じ住所に/, /^kiseiSameCheck/],
];

/** 区切りの見出しがこれだけなら、その中の欄は本人のプロフィールの項目ではない */
const NOT_MINE_SECTION =
  /^[■◆●【\s]*(論文|学会発表|受賞歴|交通費(の精算)?|(説明会|面接|選考)?の?会場|留学(経験の詳細|先)|アルバイト先|(参加した)?インターン(シップ)?先?|同伴者|(書類の)?提出先|振込先(口座)?|秘密の質問|家族構成)[】\s]*$/;

/** 1 つにまとめた文しかプロフィールにない項目。表の何行にも同じ文を入れない */
const WHOLE_LIST = new Set<FieldKey>(['qualifications', 'club', 'partTime', 'studyAbroad']);

/** 欄自身の見出し（かっこの中と ※ より後ろは除く） */
function subjects({ desc: d }: ScannedField): string[] {
  // ラジオの label は選択肢の文字なので、設問（行見出し）だけを見る
  const own = d.kind === 'radio' ? [d.context] : [d.label, d.context];
  if (!own.some((s) => s.trim())) own.push(d.prefix || d.placeholder);
  return own
    .map((s) => norm(norm(s).replace(/\([^)]*\)/g, ' ').replace(/※.*$/, '')).replace(/^[■◆●*\s]+|[*\s]+$/g, ''))
    .filter(Boolean);
}

function notMine(field: ScannedField, key: FieldKey): boolean {
  const el = field.elements[0]!;
  // 絞り込み・検索の枠（role="search"）は応募の欄ではない
  if (el.closest('[role="search"]')) return true;
  // 「私は［　］大学［　］学部の［　］です。」の穴うめは、前後の文字がどの穴のものか決まらず入れ違う
  const p = field.desc.kind === 'text' ? el.closest('p') : null;
  if (p && p.querySelectorAll('input[type="text"]').length > 1 && /^(私|わたし)は/.test(p.textContent!.trim())) return true;
  if (NOT_MINE_SECTION.test(norm(field.desc.section))) return true;
  const heads = subjects(field);
  return NOT_MINE.some(([re, keys]) => (!keys || keys.test(key)) && heads.some((h) => re.test(h)));
}

export function dropNotInProfile(fields: ScannedField[], classes: Classification[]) {
  const drop = (i: number) => {
    classes[i] = { key: null, confidence: 0, source: classes[i]!.source };
  };
  fields.forEach((f, i) => {
    const key = classes[i]!.key;
    if (key && notMine(f, key)) drop(i);
  });

  // 「資格名｜取得年月」の表の全部のマスに、資格をまとめた同じ文を入れない
  const repeated = new Map<Element, Map<FieldKey, number[]>>();
  fields.forEach((f, i) => {
    const key = classes[i]!.key;
    const table = f.elements[0]!.closest('table');
    if (!key || !table || !WHOLE_LIST.has(key) || f.desc.kind !== 'text') return;
    const byKey = repeated.get(table) ?? new Map<FieldKey, number[]>();
    byKey.set(key, [...(byKey.get(key) ?? []), i]);
    repeated.set(table, byKey);
  });
  for (const byKey of repeated.values()) {
    for (const indexes of byKey.values()) if (indexes.length > 1) indexes.forEach(drop);
  }
}
