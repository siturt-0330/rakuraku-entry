import type { Case } from '../cases';

/**
 * e2r（eARTH）の登録画面の現住所。「■現住所情報」の区切りの下に、見出しの帯（現住所郵便番号 ※）と欄が縦に並ぶ。
 * 郵便番号が空のまま、番地の欄に市区町村から入ってしまった（2026-11-06、KOKUSAI ELECTRIC）。
 * 画面を開けなかったので、見た目が同じになる作りを並べる。値はテスト用のプロフィール（150-0041・東京都渋谷区神南1-2-3）。
 */

const PREFS = ['北海道', '東京都', '大阪府'];
const pref = (name: string) => `<select name="${name}"><option value="">選択してください</option>${PREFS.map((p) => `<option>${p}</option>`).join('')}</select>`;
const zip = '<input type="text" name="zip1" size="4" maxlength="3"> - <input type="text" name="zip2" size="5" maxlength="4"> <button type="button">郵便番号検索</button>';
const req = '<span class="req">※</span>';
const ITEMS: [string, string][] = [
  ['現住所郵便番号', zip],
  ['現住所都道府県', pref('pref')],
  ['現住所市区町村', '<input type="text" name="city" size="40">'],
  ['現住所番地', '<input type="text" name="addr" size="40">'],
  ['現住所建物名', '<input type="text" name="bldg" size="40">'],
];
const EXPECT = { '[name=zip1]': '150', '[name=zip2]': '0041', '[name=pref]': '東京都', '[name=city]': '渋谷区', '[name=addr]': '神南1-2-3', '[name=bldg]': 'サンプルマンション101' };

export const CASES: Case[] = [
  {
    name: 'E-01 見出しの行（th）と欄の行（td）が縦に並ぶ表',
    html: `<form><p>■現住所情報</p><table>${ITEMS.map(([h, c]) => `<tr><th>${h}${req}</th></tr><tr><td>${c}</td></tr>`).join('')}</table></form>`,
    expect: EXPECT,
  },
  {
    name: 'E-02 dl の dt（見出しの帯）と dd（欄）',
    html: `<form><p>■現住所情報</p><dl>${ITEMS.map(([h, c]) => `<dt>${h}${req}</dt><dd>${c}</dd>`).join('')}</dl></form>`,
    expect: EXPECT,
  },
  {
    name: 'E-03 div の見出しの帯と div の欄',
    html: `<form><div class="sec">■現住所情報</div>${ITEMS.map(([h, c]) => `<div class="item"><div class="item-title">${h}${req}</div><div class="item-body">${c}</div></div>`).join('')}</form>`,
    expect: EXPECT,
  },
  {
    name: 'E-04 1つの表に見出しの行と欄の行が交互（見出しの行は td、欄にラベルなし）',
    html: `<form><table><tr><td colspan="2">■現住所情報</td></tr>${ITEMS.map(([h, c]) => `<tr class="head"><td>${h}${req}</td></tr><tr><td>${c}</td></tr>`).join('')}</table></form>`,
    expect: EXPECT,
  },
];

/**
 * e2r のプレエントリー（DIC、2026-11-18）。見出しの行と欄の行が 1 つの小さな表に縦に並び、それが外側の表の行に入る。
 * 名・メイが「確認」になり、メイに漢字が入った。その他メールアドレスに 1 つ目のアドレスが入り、確認用とずれた。
 * 本物のページから作りを写した（属性・選択肢は減らした）。値はテスト用のプロフィール
 */
const DIC_PREFS = '<option></option><option value="北海道">北海道</option><option value="東京都">東京都</option><option value="大阪府">大阪府</option><option value="海外">海外</option>';
const dicItem = (h: string, body: string, required = true) =>
  `<tr><td><table cellspacing="0" width="100%"><tbody><tr><td> ${h} ${required ? '<span class="hissu">※</span>' : ''}</td></tr><tr><td class="td1">${body}</td></tr></tbody></table></td></tr>`;
const dicBlock = (items: string[]) => `<table border="0" cellspacing="1" cellpadding="0" width="100%" class="line"><tbody>${items.join('')}</tbody></table>`;
const dicHead = (t: string) => `<table><tbody><tr><td>${t}</td></tr></tbody></table>`;
const dicTel = (p: string) => `<input type="text" maxlength="5" name="${p}_D1">-<input type="text" maxlength="4" name="${p}_D2">-<input type="text" maxlength="4" name="${p}_D3"><span class="hosoku">（半角数字）</span>`;
const dicZip = (p: string) => `<input type="text" maxlength="3" name="${p}_D1">-<input type="text" maxlength="4" name="${p}_D2"><input type="button" value=" 郵便番号検索 " class="btn1"><span class="hosoku">（半角数字）</span>`;
const DIC_HTML = `<form name="mainform"><p>【入力に際しての注意事項】<br>※印は入力必須項目です。</p>
${dicBlock([
  dicItem('氏名', ' 姓<input type="text" maxlength="96" size="16" name="I1_D1"> 名<input type="text" maxlength="96" size="16" name="I1_D2">'),
  dicItem('氏名カナ（姓・名）', ' 姓<input type="text" maxlength="96" size="16" name="I2_D1"> 名<input type="text" maxlength="96" size="16" name="I2_D2">'),
  dicItem('性別', '<input type="radio" name="I68" value="1">男性<input type="radio" name="I68" value="2">女性 ', false),
  dicItem('生年月日', '<input type="text" maxlength="4" name="I4_D1">年<input type="text" maxlength="2" name="I4_D2">月<input type="text" maxlength="2" name="I4_D3">日 '),
])}
${dicHead('■連絡先メールアドレス')}
${dicBlock([
  dicItem('連絡先メールアドレス', '<span class="shousai">最も連絡の取りやすいメールアドレス</span><br><input type="text" maxlength="128" name="I9"><br><input type="text" maxlength="128" name="I9_chk">(確認用) '),
  dicItem('その他メールアドレス', '<input type="text" maxlength="128" name="I10"><br><input type="text" maxlength="128" name="I10_chk">(確認用) ', false),
])}
${dicHead('■現住所情報')}
${dicBlock([dicItem('現住所郵便番号', dicZip('I12')), dicItem('現住所都道府県', `<span class="shousai">例）東京都</span><br><select name="I13">${DIC_PREFS}</select>`)])}
${dicBlock([dicItem('現住所市区町村', '<span class="shousai">例）千代田区千代田</span><br><input type="text" maxlength="128" name="I14">')])}
${dicBlock([dicItem('現住所番地', '<span class="shousai">例）1-2-3</span><br><input type="text" maxlength="128" name="I15">')])}
${dicBlock([dicItem('現住所建物名', '<span class="shousai">例）日本アパート201号</span><br><input type="text" maxlength="128" name="I16">', false)])}
${dicBlock([dicItem('携帯電話番号', dicTel('I5'))])}
${dicHead('■休暇中の連絡先 <input type="button" value="現住所の情報をコピー" class="btn1">')}
${dicBlock([
  dicItem('休暇中郵便番号', dicZip('I17')),
  dicItem('休暇中都道府県', `<select name="I18">${DIC_PREFS}</select>`),
  dicItem('休暇中市区町村', '<input type="text" maxlength="128" name="I19">'),
  dicItem('休暇中番地', '<input type="text" maxlength="128" name="I20">'),
  dicItem('休暇中建物名', '<input type="text" maxlength="128" name="I21">', false),
  dicItem('休暇中電話番号', dicTel('I7')),
])}
${dicHead('■学校情報<br> 学位取得、課程修了（予定）の学校情報について入力ください。')}
${dicBlock([
  dicItem('学校種別', '<select name="I47"><option></option><option value="1">四年制大学</option><option value="2">大学院（修士）</option><option value="3">大学院（博士）</option><option value="4">短期大学</option><option value="5">高等専門学校</option><option value="6">専門学校</option><option value="7">その他</option></select>'),
])}
${dicHead('■学校情報<br> 学位取得、課程修了（予定）の学校情報について入力ください。')}
${dicBlock([
  dicItem('文理区分', '<input type="radio" name="I48" value="1">文系<input type="radio" name="I48" value="2">理系 '),
  dicItem('卒業年月', '<input type="text" name="I50_D1" maxlength="4">年<select name="I50_D2"><option></option>' + Array.from({ length: 12 }, (_, i) => `<option value="${i + 1}">${i + 1}</option>`).join('') + '</select>月 <span class="hosoku">（半角数字）</span>'),
])}
${dicBlock([
  dicItem('DICを知ったきっかけ', '<select name="I13542"><option></option><option value="1">マイナビ</option><option value="2">web検索</option><option value="14">その他</option></select>'),
  dicItem('利用している媒体を教えてください。（複数回答可）', '<input type="checkbox" name="I13541" value="1">マイナビ<br><input type="checkbox" name="I13541" value="2">リクナビ<br><input type="checkbox" name="I13541" value="5">なし<br><input type="checkbox" name="I13541" value="20">その他 '),
  dicItem('その他を選択した方', '<span class="shousai">利用している媒体を記入してください。</span><br><input type="text" maxlength="3200" name="I13540">', false),
])}
${dicBlock([dicItem('【QR経由更新】更新タイプ', '<input type="text" maxlength="3200" name="I3372">', false), dicItem('【QR経由更新】更新値', '<input type="text" maxlength="3200" name="I3373">', false)])}
<p align="right"><input type="button" id="sheetNextButton" value="確認" class="bt1"></p></form>`;

CASES.push({
  name: 'E-05 e2r のプレエントリー（DIC）：小さな表の見出しの行と欄の行',
  html: DIC_HTML,
  profile: { emailSub: 'sub@example.com', discoverySource: 'リクナビ、web検索、その他' },
  expect: {
    '[name=I1_D1]': '山田',
    '[name=I1_D2]': '太郎',
    '[name=I2_D1]': 'ヤマダ',
    '[name=I2_D2]': 'タロウ',
    'radio:I68': '1', // 男性（選択肢の文字が label で囲まれていないので value で比べる）
    '[name=I4_D1]': '1999',
    '[name=I4_D2]': '4',
    '[name=I4_D3]': '1',
    '[name=I9]': 'taro@example.com',
    '[name=I9_chk]': 'taro@example.com',
    '[name=I10]': 'sub@example.com',
    '[name=I10_chk]': 'sub@example.com',
    '[name=I12_D1]': '150',
    '[name=I12_D2]': '0041',
    '[name=I13]': '東京都',
    '[name=I14]': '渋谷区',
    '[name=I15]': '神南1-2-3',
    '[name=I16]': 'サンプルマンション101',
    '[name=I5_D1]': '090',
    '[name=I5_D2]': '1234',
    '[name=I5_D3]': '5678',
    '[name=I17_D1]': '150',
    '[name=I17_D2]': '0041',
    '[name=I18]': '東京都',
    '[name=I19]': '渋谷区',
    '[name=I20]': '神南1-2-3',
    '[name=I21]': 'サンプルマンション101',
    // 休暇中の連絡先が現住所と同じなら自宅の電話番号
    '[name=I7_D1]': '03',
    '[name=I7_D2]': '1234',
    '[name=I7_D3]': '5678',
    '[name=I47]': '1',
    'radio:I48': '1', // 文系
    '[name=I50_D1]': '2026',
    '[name=I50_D2]': '3',
    // 「リクナビ」は選択肢にないので、次の「web検索」
    '[name=I13542]': '2',
    '[name=I13540]': '',
    '[name=I3372]': '',
    '[name=I3373]': '',
  },
});

const KIKKAKE = '<option></option><option value="1">マイナビ</option><option value="2">web検索</option><option value="3">学校の紹介（キャリアセンター・指導教官等）</option><option value="14">その他</option>';
CASES.push(
  {
    name: 'E-06 知ったきっかけ：プロフィールが空なら触らない',
    html: `<form>${dicBlock([dicItem('DICを知ったきっかけ', `<select name="k1">${KIKKAKE}</select>`)])}</form>`,
    expect: { '[name=k1]': '' },
  },
  {
    name: 'E-07 知ったきっかけ：先頭の候補を選ぶ・言い回しの違う見出し',
    html: `<form>${dicBlock([
      dicItem('DICを知ったきっかけ', `<select name="k1">${KIKKAKE}</select>`),
      dicItem('当社をどこで知りましたか', `<select name="k2">${KIKKAKE}</select>`),
      dicItem('当社を知った経緯', '<input type="text" name="k3">'),
    ])}</form>`,
    profile: { discoverySource: 'マイナビ、その他' },
    expect: { '[name=k1]': '1', '[name=k2]': '1', '[name=k3]': 'マイナビ' },
  },
);
