import type { Case } from '../cases';

/**
 * アンケートの設問で、赤字の 1 行目が「〇〇の方にお伺いします」と対象を決めているもの（2026-11）。
 * 国内の学部生なのに、「日本国外の大学・大学院に在籍している方」の文理に「文系」、
 * 「大学院に在籍されている方」の「卒業された大学・学部・学科名」に今の学科が入った。
 * 画面の写真しかないので、作りを変えて並べる。
 */
const GRAD = { schoolType: '大学院（修士）' as const, school: '架空大学大学院', faculty: '経済学研究科', department: '経済学専攻' };
const bunri = '<label><input type="radio" name="q2" value="1">文系</label> <label><input type="radio" name="q2" value="2">理系</label>';
const Q2 = ['日本国外の大学・大学院に在籍している方にお伺いします。', '文系学部または理系学部のどちらに在籍しているかをご選択ください。'];
const Q3 = ['大学院に在籍されている方にお伺いします。', '卒業された大学・学部・学科名をご入力ください。'];
const text = '<input type="text" name="q3">';

const divs = (n: number, [red, ask]: string[], input: string) =>
  `<div class="q"><div class="no"><span>設問 ${n}</span></div><div class="body"><p class="red">${red}</p><p>${ask}</p><div>${input}</div></div></div>`;
const table = (n: number, [red, ask]: string[], input: string) =>
  `<table><tr><th>設問 ${n}</th><td><span style="color:red">${red}</span><br>${ask}<br>${input}</td></tr></table>`;
const dl = (n: number, [red, ask]: string[], input: string) => `<dl><dt>設問 ${n}</dt><dd><p>${red}</p><p>${ask}</p>${input}</dd></dl>`;

const one = (name: string, html: string, expect: Case['expect'], more: Partial<Case> = {}): Case => ({ name: `SV ${name}`, html: `<form>${html}</form>`, expect, ...more });

export const CASES: Case[] = [
  ...(
    [
      ['div', divs],
      ['表', table],
      ['dl', dl],
    ] as const
  ).flatMap(([kind, make]) => [
    one(`${kind} 国外の大学の方だけ・国内の学部生`, make(2, Q2, bunri), { 'radio:q2': '' }),
    one(`${kind} 国外の大学の方だけ・Sophon が文理と答える`, make(2, Q2, bunri), { 'radio:q2': '' }, { ai: 'bunri', threshold: 0.99 }),
    one(`${kind} 大学院の方だけ・学部生`, make(3, Q3, text), { '[name=q3]': '' }),
    one(`${kind} 大学院の方だけ・学部生・Sophon が学科と答える`, make(3, Q3, text), { '[name=q3]': '' }, { ai: 'department', threshold: 0.99 }),
    // 大学院生の「卒業された大学」は学部のときの大学で、プロフィールにない
    one(`${kind} 大学院の方だけ・大学院生`, make(3, Q3, text), { '[name=q3]': '' }, { profile: GRAD }),
    // 対象に当てはまる人には入れる
    one(`${kind} 大学・大学院の方・学部生の文理`, make(2, ['大学・大学院に在籍している方にお伺いします。', Q2[1]!], bunri), { 'radio:q2': '文系' }),
    one(`${kind} 大学院の方だけ・大学院生の研究科`, make(3, [Q3[0]!, '在籍されている研究科名をご入力ください。'], text), { '[name=q3]': '経済学研究科' }, { profile: GRAD }),
  ]),
];
