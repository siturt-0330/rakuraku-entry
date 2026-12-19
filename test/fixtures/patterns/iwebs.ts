import type { Case } from '../cases';

/**
 * i-webs のエントリーシート（サントリー、2026-11）。画面の写真から作りを写したもので、本物の HTML ではない。
 * 見出しの帯の下に「見出しのセル｜説明文と欄」の表が並び、最終学歴の入学・卒業と卒業区分が入らなかった（見出しの「最終学歴」で学校区分の欄と判定していた）。
 */
const years = () =>
  `<option value="">-▼-</option>${Array.from({ length: 16 }, (_, i) => 2016 + i).map((y) => `<option>${y}</option>`).join('')}`;
const months = () =>
  `<option value="">-▼-</option>${Array.from({ length: 12 }, (_, i) => i + 1).map((m) => `<option value="${m}">${String(m).padStart(2, '0')}</option>`).join('')}`;
const band = (t: string) => `<tr><th colspan="2">${t}</th></tr>`;
const row = (h: string, body: string) => `<tr><th><span class="req">◆</span>${h}</th><td>${body}</td></tr>`;
const term = (t: string, n: string, tail = '') =>
  `<div>${t} <select name="${n}_y">${years()}</select>年 <select name="${n}_m">${months()}</select>月${tail}</div>`;

const HTML = `<form><table>
${band('１．「ENTRY FORM」の入力')}
${band('昼間に連絡可能な電話番号')}
${row('昼間に連絡可能な電話番号<br>（携帯電話等）', '電話番号：<br><input type="text" name="tel1"> - <input type="text" name="tel2"> - <input type="text" name="tel3">')}
${band('学歴について<br>※登録いただいた最終学歴情報からご確認ください。<br>※修正する場合は「学校検索」をクリックしてください。')}
${row('学校名', 'サンプル大学')}
${row('最終学歴入卒年', term('入学（最終学歴）', 'uin') + term('卒業（最終学歴）', 'uout', ' <select name="ust"><option value="">-▼-</option><option>卒業（修了）</option><option>卒業（修了）見込み</option><option>中退</option></select>'))}
${row('高校', '例：○○高等学校<br>※中高一貫校なども含みます。<br><input type="text" name="hs">')}
${row('高校入卒年', term('入学（高校）', 'hin') + term('卒業（高校）', 'hout'))}
</table></form>`;

export const CASES: Case[] = [
  {
    name: 'W-01 i-webs のエントリーシート（サントリー）：分かれた電話番号・高校・入卒年',
    html: HTML,
    profile: { highSchool: 'サンプル高等学校', highSchoolAdmission: '2019-04', highSchoolGraduation: '2022-03' },
    expect: {
      '[name=tel1]': '090',
      '[name=tel2]': '1234',
      '[name=tel3]': '5678',
      '[name=uin_y]': '2022',
      '[name=uin_m]': '4',
      '[name=uout_y]': '2026',
      '[name=uout_m]': '3',
      '[name=ust]': '卒業（修了）見込み',
      '[name=hs]': 'サンプル高等学校',
      '[name=hin_y]': '2019',
      '[name=hin_m]': '4',
      '[name=hout_y]': '2022',
      '[name=hout_m]': '3',
    },
  },
  {
    name: 'W-02 最終学歴の入卒年：手で選んだ値は書きかえない',
    html: HTML,
    setup(root) {
      const pick = (n: string, text: string) => {
        const s = root.querySelector<HTMLSelectElement>(`[name=${n}]`)!;
        s.selectedIndex = Array.from(s.options).findIndex((o) => o.text === text);
      };
      pick('uin_y', '2021');
      pick('uin_m', '10');
      pick('uout_y', '2025');
      pick('uout_m', '09');
      pick('ust', '中退');
    },
    expect: { '[name=uin_y]': '2021', '[name=uin_m]': '10', '[name=uout_y]': '2025', '[name=uout_m]': '9', '[name=ust]': '中退' },
  },
  {
    name: 'W-03 卒業区分：既卒の人は、見込みが先に並んでいても「卒業（修了）」',
    html: `<form><table>${row('最終学歴入卒年', term('卒業（最終学歴）', 'uout', ' <select name="ust"><option value="">-▼-</option><option>卒業（修了）見込み</option><option>卒業（修了）</option></select>'))}</table></form>`,
    profile: { graduationStatus: 'graduated' },
    expect: { '[name=uout_y]': '2026', '[name=uout_m]': '3', '[name=ust]': '卒業（修了）' },
  },
  {
    name: 'W-04 高校の卒業区分に、大学の「卒業見込み」を入れない',
    html: `<form><table>${row('高校入卒年', term('卒業（高校）', 'hout', ' <select name="hst"><option value="">-▼-</option><option>卒業見込み</option><option>卒業</option></select>'))}</table></form>`,
    expect: { '[name=hst]': '' },
  },
];

const period = (t: string, n: string) => `${t}<br><select name="${n}_y">${years()}</select>年 <select name="${n}_m">${months()}</select>月`;
const plain = (h: string, body: string) => `<tr><th>${h}</th><td>${body}</td></tr>`;
const FIVE = [1, 2, 3, 4, 5];
/** その他経歴 → ゼミ → 課外活動（5 件）。課外活動の帯は 40 文字を超えるので、区切りの見出しに読まれない */
const CAREER = `<form><table>
${band('その他経歴（海外居住、編入、専門学校通学等）について記載ください。')}
${[1, 2]
  .map((i) => plain(`(${i})`, `<input type="text" name="other${i}">`) + plain('', `期間を選択してください。<br>${term(`From（${i}）`, `from${i}`)}${term(`To（${i}）`, `to${i}`)}`))
  .join('')}
${band('ゼミ・研究室についてご記入ください。')}
${row('テーマ', '30文字以内<br><input type="text" name="theme">')}
${band('部活動・クラブなどの課外活動（アルバイト含む）について教えてください。<br>各活動内容に対して、役割、期間もご入力ください。※最大5つまで<br>＜記入例＞<br>（1）体育会サッカー部 / 主将 / 20XX年X月～<br>（4）留学（アメリカ） / なし / 20XX年X月～')}
${FIVE.map(
  (i) =>
    plain(`(${i})`, `活動内容<br><input type="text" name="act${i}">`) +
    plain('', `役割<br><input type="text" name="role${i}">`) +
    plain('', period('開始時期', `start${i}`)) +
    plain('', period('終了時期（継続中の場合はブランクとしてください。）', `end${i}`)),
).join('')}
</table></form>`;

const CAREER_EMPTY: Record<string, string> = Object.fromEntries(
  [
    ...[1, 2].flatMap((i) => [`other${i}`, `from${i}_y`, `from${i}_m`, `to${i}_y`, `to${i}_m`]),
    ...FIVE.flatMap((i) => [`act${i}`, `role${i}`, `start${i}_y`, `start${i}_m`, `end${i}_y`, `end${i}_m`]),
  ].map((n) => [`[name=${n}]`, '']),
);
const CAREER_PROFILE = {
  lab: 'サンプルゼミ',
  researchTheme: 'サンプルの研究',
  club: 'サンプル部',
  clubRole: '副部長',
  partTime: 'カフェのアルバイト',
};

CASES.push(
  {
    name: 'W-05 その他経歴（編入など）に大学名を入れず、課外活動の役割にゼミ名を入れない',
    html: CAREER,
    profile: CAREER_PROFILE,
    setup(root) {
      root.querySelector<HTMLInputElement>('[name=act1]')!.value = '手で書いた活動';
    },
    expect: { ...CAREER_EMPTY, '[name=act1]': '手で書いた活動', '[name=theme]': 'サンプルの研究' },
  },
  // Sophon（AI）がそう答えても入れない
  ...(['school', 'lab', 'club', 'admissionYear'] as const).map((ai) => ({
    name: `W-06 その他経歴・課外活動：Sophon が ${ai} と答えても入れない`,
    html: CAREER,
    profile: CAREER_PROFILE,
    ai,
    expect: CAREER_EMPTY,
  })),
);
