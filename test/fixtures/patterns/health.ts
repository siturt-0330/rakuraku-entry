import type { Case } from '../cases';
import { CASES as NOVEL } from './novel';

/**
 * i-webs の「性別・健康状態」の帯（2026-11）。健康状態の欄に「男性」が入った。
 * 画面の写真しかないので、帯と見出しの作りを変えて並べる。
 */
const profile = NOVEL[0]!.profile;
const note = '良好の場合は、「良好」とご入力ください。<br>職務上配慮等が必要な場合は、詳細をご入力ください。<br>';
const bare = '<input type="text" name="h">';
const jq = '<div class="jqTransformInputWrapper"><div class="jqTransformInputInner"><div><input type="text" name="h" class="jqTransformInput"></div></div></div>';
const sex = ['男性', '女性', 'あてはまらない', '回答しない'].map((v) => `<label><input type="radio" name="s" value="${v}">${v}</label>`).join('') + '<button type="button">リセット</button>';
const one = (name: string, html: string, more: Partial<Case> = {}): Case => ({
  name: `HL ${name}`,
  html: `<form>${html}</form>`,
  profile,
  expect: { '[name=h]': '', ...(html.includes('name="s"') ? { 'radio:s': '男性' } : {}) },
  ...more,
});
const BAND = '性別・健康状態';
const rows = (input: string) => `<table><tr><th colspan="2">${BAND}</th></tr><tr><th>◆性別</th><td>${sex}</td></tr><tr><th>◆健康状態</th><td>${note}${input}</td></tr></table>`;
const dl = (input: string) => `<h3>${BAND}</h3><dl><dt>◆性別</dt><dd>${sex}</dd><dt>◆健康状態</dt><dd>${note}${input}</dd></dl>`;
const boxes = (input: string) =>
  `<div class="formbox"><span class="heading_l2l">${BAND}</span></div><div class="formbox"><div class="formbox01">◆性別</div><div class="formbox02">${sex}</div></div><div class="formbox"><div class="formbox01">◆健康状態</div><div class="formbox02">${note}${input}</div></div>`;
const headless = (input: string) => `<h3>${BAND}</h3><div><div>${input}</div></div>`;

export const CASES: Case[] = [
  one('表', rows(bare)),
  one('表・jqTransform', rows(jq)),
  one('dl', dl(bare)),
  one('dl・jqTransform', dl(jq)),
  one('div の箱', boxes(bare)),
  one('div の箱・jqTransform', boxes(jq)),
  one('帯だけが手がかり', headless(bare)),
  one('帯だけが手がかり・name に sex', headless('<input type="text" name="h" id="sex_health">')),
  one('帯だけが手がかり・Sophon が性別と答える', headless(bare), { ai: 'gender' }),
  one('表・Sophon が性別と答える', rows(jq), { ai: 'gender' }),
  one('div の箱・Sophon が性別と答える', boxes(jq), { ai: 'gender' }),
];

// 見出しが読めない作り：説明が長くて 60 字を超える・欄が深く包まれている
const long = '良好の場合は、「良好」とご入力ください。<br>職務上配慮等が必要な場合は、詳細をご入力ください。<br>ご記入いただいた内容は、配属先の検討と入社後の配慮のためにだけ使用します。<br>';
const deep = (input: string) => `<h3>${BAND}</h3><div><p>${long}</p><div><div><div><div>${input}</div></div></div></div></div>`;
CASES.push(
  one('説明が長い div の箱・jqTransform', boxes(jq).replace(note, long)),
  one('見出しが読めない・深い包み', deep(bare)),
  one('見出しが読めない・jqTransform', deep(jq)),
  one('見出しが読めない・Sophon が性別と答える', deep(jq), { ai: 'gender' }),
);
