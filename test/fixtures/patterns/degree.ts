import type { Case } from '../cases';

/**
 * axol のエントリーシート（Rapidus、2026-12）。「修士入学（年月）」「博士卒業（年月）」が設問ごとに並び、
 * 学部生なのに修士・博士の入学・卒業年月まで入った。課程を名指しした欄は、その課程の人だけに入れる。
 * 画面の写真から作りを写した（年の選択肢は減らした）。値はテスト用のプロフィール
 */
const years = Array.from({ length: 13 }, (_, i) => 2018 + i)
  .map((y) => `<option value="${y}">${y}</option>`)
  .join('');
const months = Array.from({ length: 12 }, (_, i) => `<option value="${i + 1}">${String(i + 1).padStart(2, '0')}</option>`).join('');
const date = (n: number, q: string) =>
  `<div class="form__item"><div class="form__item__title__wrap"><div class="form__item__title">設問 ${n}</div></div><div class="form__item__multi"><div class="form__item__group"><div class="memo__wrap" role="group" aria-labelledby="q${n}"><div id="q${n}" class="form__item__text">${q}</div><span><label><span class="sr-only">年</span><select name="d${n}_Y"><option value="">--</option>${years}</select></label><span aria-hidden="true">年 </span><label><span class="sr-only">月</span><select name="d${n}_m"><option value="">--</option>${months}</select></label><span aria-hidden="true">月</span></span></div></div></div></div>`;
const text = (n: number, q: string) =>
  `<div class="form__item"><div class="form__item__title__wrap"><div class="form__item__title">設問 ${n}</div></div><div class="form__item__multi"><div class="form__item__group"><label class="memo__wrap" aria-labelledby="q${n}"><div id="q${n}" class="form__item__text">${q}</div><input type="text" name="t${n}"></label></div></div></div>`;

const HTML = `<form>
${date(5, '大学入学（年月）を入力してください。')}
${date(6, '大学卒業（年月）を入力してください。')}
${text(7, '<b>（大学院生／修士課程についてご回答ください）</b><br>大学院名・学科・専攻名を入力してください。<br>（例）●●●大学院●●●科●●●専攻')}
${date(8, '修士入学（年月）を入力してください。')}
${date(9, '修士卒業（年月）を入力してください。')}
${text(10, '<b>（大学院生／博士課程についてご回答ください）</b><br>大学院名・学科・専攻名を入力してください。<br>（例）●●●大学院●●●科●●●専攻')}
${date(11, '博士入学（年月）を入力してください。')}
${date(12, '博士卒業（年月）を入力してください。')}
</form>`;

const empty = (ns: number[]) => Object.fromEntries(ns.flatMap((n) => [[`[name=d${n}_Y]`, ''], [`[name=d${n}_m]`, '']]));
const MASTER = { schoolType: '大学院（修士）' as const, school: '架空大学大学院', faculty: '経済学研究科', department: '経済学専攻', admission: '2026-04', graduation: '2028-03' };

export const CASES: Case[] = [
  {
    name: 'DG 学部生：修士・博士の入学・卒業年月と大学院名は空',
    html: HTML,
    expect: { '[name=d5_Y]': '2022', '[name=d6_Y]': '2026', ...empty([8, 9, 11, 12]), '[name=t7]': '', '[name=t10]': '' },
  },
  {
    name: 'DG 学部生・Sophon が入学年月と答える：修士・博士は空',
    html: HTML,
    ai: 'admission',
    threshold: 0.99,
    expect: { ...empty([8, 9, 11, 12]), '[name=t7]': '', '[name=t10]': '' },
  },
  {
    name: 'DG 修士の人：修士の入学・卒業年月は入れ、博士は空',
    html: HTML,
    profile: MASTER,
    expect: { '[name=d8_Y]': '2026', '[name=d8_m]': '4', '[name=d9_Y]': '2028', '[name=d9_m]': '3', ...empty([11, 12]), '[name=t10]': '' },
  },
];

/** 年の選択肢に、プロフィールの年がない（「-- 年 04 月」の半分だけの日付にしない） */
const narrowYears = (n: number, q: string, from: number) =>
  date(n, q).replace(years, Array.from({ length: 5 }, (_, i) => `<option value="${from + i}">${from + i}</option>`).join(''));
CASES.push(
  {
    name: 'DG 年の選択肢に入学年がない：月も入れない',
    html: `<form>${narrowYears(5, '大学入学（年月）を入力してください。', 2024)}${date(6, '大学卒業（年月）を入力してください。')}</form>`,
    expect: { '[name=d5_Y]': '', '[name=d5_m]': '', '[name=d6_Y]': '2026', '[name=d6_m]': '3' },
  },
  {
    name: 'DG 生年月日の年の選択肢に生まれ年がない：月・日も入れない',
    html: `<form><table><tr><th>生年月日</th><td><select name="by"><option value="">--</option><option>2010</option><option>2011</option></select>年<select name="bm"><option value="">--</option>${months}</select>月<select name="bd"><option value="">--</option>${Array.from({ length: 31 }, (_, i) => `<option value="${i + 1}">${i + 1}</option>`).join('')}</select>日</td></tr></table></form>`,
    expect: { '[name=by]': '', '[name=bm]': '', '[name=bd]': '' },
  },
);
