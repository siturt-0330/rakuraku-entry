import type { Case } from '../cases';

/**
 * 設問の対象の人を決める言い回し（「〇〇の方にお伺いします」「〇〇の方は回答不要」「対象：〇〇」）を広く並べる（2026-11）。
 * 対象に当てはまらない人には、聞いている中身（学部名）がプロフィールにあっても入れない。当てはまる人には入れる。
 * 既定のプロフィールは国内の大学の学部生・文系・卒業見込み・日本国籍。
 */
const GRAD = { schoolType: '大学院（修士）' as const, faculty: '経済学研究科' };
const RIKEI = { bunri: '理系' as const };

/** [対象の文, 既定のプロフィールで入るか, 別のプロフィール（入る／入らないが逆になる）] */
const TARGETS: [string, boolean, Case['profile']?][] = [
  ['理系の方にお伺いします。', false, RIKEI],
  ['理系の方へ。', false, RIKEI],
  ['【理系の方のみ】', false, RIKEI],
  ['理系学生の方のみご回答ください。', false, RIKEI],
  ['大学院生の方にお聞きします。', false, GRAD],
  ['院生のみ回答してください。', false, GRAD],
  ['修士課程に在籍中の方へお伺いします。', false, GRAD],
  ['博士課程の方にお伺いします。', false],
  ['既卒の方にお伺いします。', false],
  ['社会人経験のある方にお伺いします。', false],
  ['高等専門学校に在籍している方にお伺いします。', false],
  ['短期大学に在籍の方にお伺いします。', false],
  ['専門学校に在籍の方にお伺いします。', false],
  ['海外の大学に在籍している方のみご回答ください。', false],
  ['外国人留学生の方にお伺いします。', false],
  ['外国籍の方にお伺いします。', false],
  ['編入学された方にお伺いします。', false],
  ['上記で「有」と回答された方にお伺いします。', false],
  ['対象：大学院生', false, GRAD],
  ['文系の方は回答不要です。', false, RIKEI],
  ['学部生の方は記入不要です。', false, GRAD],
  ['大学院生以外の方は回答不要です。', false, GRAD],
  ['文系の方にお伺いします。', true, RIKEI],
  ['学部生の方にお伺いします。', true, GRAD],
  ['理系の方は回答不要です。', true, RIKEI],
  ['大学院生の方は記入不要です。', true, GRAD],
  ['大学に在籍している方にお伺いします。', true],
  ['国内の大学に在籍している方にお伺いします。', true],
  ['大学生・大学院生の方にお伺いします。', true],
  ['全員にお伺いします。', true],
  ['卒業見込みの方にお伺いします。', true],
];

const ASK = "在籍している学部・研究科名をご入力ください。";
const input = '<input type="text" name="t">';
const divs = (who: string) => `<div class="q"><div class="no">設問</div><div class="body"><p class="red">${who}</p><p>${ASK}</p><div>${input}</div></div></div>`;
const table = (who: string) => `<table><tr><th>設問</th><td><span style="color:red">${who}</span><br>${ASK}<br>${input}</td></tr></table>`;
const head = (who: string) => `<table><tr><th>学部・研究科名<br><span>${who}</span></th><td>${input}</td></tr></table>`;

/** プロフィールで入る値 */
const valueFor = (p: Case['profile']) => (p && 'faculty' in p ? p.faculty! : '経済学部');

export const CASES: Case[] = TARGETS.flatMap(([who, fills, other]) =>
  (
    [
      ['div', divs],
      ['表', table],
      ['見出し', head],
    ] as const
  ).flatMap(([kind, make]): Case[] => {
    const html = `<form>${make(who)}</form>`;
    const cases: Case[] = [
      { name: `TG ${kind} ${who}・既定`, html, expect: { '[name=t]': fills ? '経済学部' : '' } },
      { name: `TG ${kind} ${who}・既定・Sophon`, html, expect: { '[name=t]': fills ? '経済学部' : '' }, ai: 'faculty', threshold: 0.99 },
    ];
    if (other) cases.push({ name: `TG ${kind} ${who}・逆`, html, profile: other, expect: { '[name=t]': fills ? '' : valueFor(other) } });
    return cases;
  }),
);
CASES.push(
  ...(
    [
      ['div', divs],
      ['表', table],
      ['見出し', head],
    ] as const
  ).map(([kind, make]): Case => ({ name: `TG ${kind} 対象の文なし`, html: `<form>${make('')}</form>`, expect: { '[name=t]': '経済学部' } })),
);
