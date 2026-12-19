import type { Case } from '../cases';
import type { Profile } from '../../../lib/types';

/**
 * ほかの組にない型の点検（2026-11）。サントリーで起きた「見出しの中の単語だけで項目を決める」「1 つ前の区切りを引きずる」
 * 「人が入れた値を変える」と同じ系統の誤りを、今までに写していない質問・作りで探す。
 *   N-A 言葉は同じだが、プロフィールにない情報  N-B 選択肢の中身に引っぱられる設問
 *   N-C 本人確認・お金・セキュリティ            N-D 人・サイトが先に入れた値
 *   N-E 今までにない HTML の作り                N-F 繰り返しの表・前の区切りの引きずり
 * まだ直していないもの（写しは置いていない）：
 *   - 登録済みの checked / selected がプロフィールの値に変わる（サイトの仮の初期値と区別できない）
 *   - 見出しが画像（alt）だけの欄は読めずに空
 *   - 穴うめの文・資格の表は、間違って入れないよう空にしている（正しく分けて入れてはいない）
 * 値が空だと誤った判定が隠れるので、プロフィールは全項目を埋める（すべて架空）。
 */
const FULL: Partial<Profile> = {
  emailSub: 'sub@example.com',
  nearestLine: 'サンプル線',
  nearestStation: 'サンプル駅',
  emergencyName: '山田 花子',
  emergencyRelation: '母',
  emergencyPhone: '090-0000-1111',
  schoolOwnership: '私立',
  fieldCategory: '経済',
  degree: '学士',
  lab: 'サンプルゼミ',
  campus: 'サンプル',
  advisor: '佐藤一郎',
  advisorTitle: '教授',
  researchTheme: 'サンプルの研究',
  highSchool: 'サンプル高等学校',
  highSchoolAdmission: '2019-04',
  highSchoolGraduation: '2022-03',
  highSchoolPrefecture: '東京都',
  driverLicense: 'regular',
  driverLicenseDate: '2023-08',
  toeic: '800',
  toeicDate: '2024-06',
  toeicListening: '420',
  toeicReading: '380',
  toefl: '90',
  eiken: '2級',
  otherLanguage: '中国語',
  qualifications: [{ name: '簿記2級', date: '2024-11' }],
  pcSkills: 'Excel',
  club: 'サンプル部',
  clubRole: '副部長',
  studyAbroad: 'カナダに3か月',
  partTime: 'カフェのアルバイト',
  hobbies: '読書',
  specialSkills: '将棋',
  portfolioUrl: 'https://example.com/works',
  githubUrl: 'https://github.com/example',
  desiredLocations: ['東京都', '大阪府', '愛知県'],
  desiredJob: '営業',
  personalRequest: '貴社の規定に従います。',
  discoverySource: 'マイナビ',
  currentCompany: 'サンプル商事',
  currentJobType: '事務',
  employmentType: '正社員',
  currentSalary: '400',
  desiredSalary: '450',
  availableDate: '2026-04',
  workHistory: 'サンプル商事で事務',
};

const t = (n: string, more = '') => `<input type="text" name="${n}"${more}>`;
const area = (n: string) => `<textarea name="${n}"></textarea>`;
const sel = (n: string, items: (string | number)[]) =>
  `<select name="${n}"><option value="">--</option>${items.map((v) => `<option>${v}</option>`).join('')}</select>`;
const rad = (n: string, items: string[], checked = '') =>
  items.map((v) => `<label><input type="radio" name="${n}" value="${v}"${v === checked ? ' checked' : ''}>${v}</label>`).join('');
const ym = (n: string) =>
  `${sel(`${n}_y`, Array.from({ length: 14 }, (_, i) => 2016 + i))}年${sel(`${n}_m`, Array.from({ length: 12 }, (_, i) => i + 1))}月`;
const table = (...rows: [string, string][]) => `<table>${rows.map(([h, b]) => `<tr><th>${h}</th><td>${b}</td></tr>`).join('')}</table>`;
const part = (title: string, ...rows: [string, string][]) => `<h3>${title}</h3>${table(...rows)}`;
const grid = (heads: string[], keys: string[], n = 2) =>
  `<table><thead><tr>${heads.map((h) => `<th>${h}</th>`).join('')}</tr></thead><tbody>${Array.from(
    { length: n },
    (_, i) => `<tr>${keys.map((k) => `<td>${t(`${k}${i}`)}</td>`).join('')}</tr>`,
  ).join('')}</tbody></table>`;
const PREFS = ['北海道', '宮城県', '東京都', '神奈川県', '愛知県', '京都府', '大阪府', '広島県', '福岡県'];

/** どの欄にも入れない形。filled には、入るのが正しい欄だけを書く */
function none(name: string, body: string, filled: Case['expect'] = {}, more: Partial<Case> = {}): Case {
  const expect: Case['expect'] = {};
  const root = new DOMParser().parseFromString(body, 'text/html');
  root.querySelectorAll<HTMLInputElement>('input[name], select[name], textarea[name]').forEach((el) => {
    if (el.type === 'radio') expect[`radio:${el.name}`] = '';
    else expect[`[name=${el.name}]`] = el.type === 'checkbox' ? false : '';
  });
  return { name, html: `<form>${body}</form>`, profile: FULL, expect: { ...expect, ...filled }, ...more };
}

const IDENTITY = table(
  ['マイナンバー（個人番号）', t('myno')],
  ['パスポート番号', t('passport')],
  ['口座番号', t('account')],
  ['メールに届いた認証コード', t('code')],
  ['秘密の質問の答え', t('secret')],
);

export const CASES: Case[] = [
  // ---- N-A 言葉は同じだが、プロフィールにない情報 ----
  none('N-A01 論文', part('論文', ['論文題目', t('title')], ['著者名', t('author')], ['掲載誌名', t('journal')], ['発表年月', ym('pub')])),
  none('N-A02 学会発表', part('学会発表', ['学会名', t('society')], ['発表テーマ', t('theme')], ['開催都道府県', sel('place', PREFS)])),
  none('N-A03 受賞歴', part('受賞歴', ['賞の名称', t('award')], ['主催団体名', t('host')], ['受賞年月', ym('won')])),
  none('N-A04 交通費の精算', part('交通費の精算', ['出発駅', t('from')], ['到着駅', t('to')], ['利用した路線', t('line')], ['金額', t('fee')])),
  none('N-A05 会場の情報', part('説明会の会場', ['会場名', t('hall')], ['会場の住所', t('addr')], ['会場の最寄り駅', t('station')], ['会場の電話番号', t('tel')])),
  none('N-A06 受験地', table(['適性検査の受験地', sel('site', PREFS)], ['テストセンターの会場がある都道府県', sel('center', PREFS)])),
  none('N-A07 呼び名', table(['ニックネーム', t('nick')], ['ペンネーム', t('pen')], ['呼ばれたい名前', t('call')])),
  none('N-A08 アカウント名', table(['Instagram のアカウント名', t('ig')], ['LINE の表示名', t('line')], ['X（旧Twitter）のユーザー名', t('x')])),
  none('N-A09 留学先', part('留学経験の詳細', ['留学先大学名', t('school')], ['留学先の国', t('country')], ['留学先での専攻', t('major')], ['留学開始年月', ym('start')])),
  none('N-A10 副専攻', table(['副専攻', t('minor')], ['ダブルメジャーの学部名', t('second')])),
  none('N-A11 転学部', table(['転学部前の学部名', t('before')], ['転学部した年月', ym('moved')])),
  none('N-A12 併願先', part('就職活動の状況', ['併願している企業名', t('other')], ['選考中の会社名', t('now')], ['内定先の会社名', t('offer')])),
  none('N-A13 OB訪問', part('OB訪問', ['訪問した社員名', t('who')], ['OB・OG の出身学部', t('dept')], ['訪問した年月', ym('met')])),
  none('N-A14 アルバイト先', part('アルバイト先', ['店名', t('shop')], ['所在地', t('addr')], ['電話番号', t('tel')], ['開始年月', ym('start')])),
  none('N-A15 インターン先', part('参加したインターン', ['受入先の会社名', t('co')], ['部門・コース', t('course')], ['参加期間', t('term')])),
  none('N-A16 成績', table(['GPA', t('gpa')], ['取得単位数', t('credit')], ['卒業に必要な単位数', t('need')], ['大学での成績優秀表彰', t('honor')])),
  none('N-A17 体の情報', table(['身長', t('height')], ['体重', t('weight')], ['血液型', sel('blood', ['A', 'B', 'O', 'AB'])])),
  none('N-A18 好きなもの', table(['好きな建物', t('building')], ['好きな駅', t('station')], ['好きな学校の科目', t('subject')], ['座右の銘', t('motto')])),
  none('N-A19 尊敬する人', table(['尊敬する人物の名前', t('who')], ['影響を受けた本の著者名', t('author')])),
  none('N-A20 自由課題', part('課題', ['課題のテーマ', t('theme')], ['作品のタイトル', t('title')])),
  none('N-A21 有効期限', table(['学生証の有効期限', ym('card')], ['在留期限', ym('visa')], ['在留資格', t('status')])),
  none('N-A22 同伴者', part('同伴者', ['氏名', t('name')], ['フリガナ', t('kana')], ['電話番号', t('tel')])),
  none('N-A23 書類の提出先', part('書類の提出先', ['郵便番号', t('zip')], ['住所', t('addr')], ['宛名', t('to')])),
  none('N-A24 将来の住まい', table(['入社後に住みたい都道府県', sel('live', PREFS)], ['入寮を希望する寮の建物名', t('dorm')])),
  none('N-A25 商品名', table(['当社で好きな商品名', t('item')], ['知っている当社のブランド名', t('brand')], ['応募するコース名', t('course')])),
  none('N-A26 ファイル名', table(['提出したファイル名', t('file')], ['プロジェクト名', t('project')], ['チーム名', t('team')])),
  none('N-A27 出身小中学校', table(['出身小学校', t('elem')], ['通っていた塾・予備校名', t('cram')], ['日本語学校名', t('jls')])),
  none('N-A28 英語の他人の欄', table(['Referrer name', t('ref')], ['Recruiter email', t('mail')], ['Company phone', t('tel')])),
  none('N-A29 身内の勤務', table(['当社グループに勤務する親族の氏名', t('name')], ['その方の所属部署', t('dept')])),
  none('N-A30 苦手なこと', table(['苦手な語学', t('lang')], ['今後取りたい資格', t('want')], ['やってみたい趣味', t('hobby')])),

  // ---- N-B 選択肢の中身に引っぱられる設問 ----
  none('N-B01 男女比のクイズ', table(['当社の社員で人数が多いのはどちらだと思いますか', rad('quiz', ['男性', '女性'])])),
  none('N-B02 相手の性別', table(['面談を希望する先輩社員の性別', rad('mentor', ['男性', '女性', 'どちらでもよい'])])),
  none('N-B03 興味のある文理', table(['興味のある職種の分類', rad('kind', ['文系職', '理系職'])])),
  none('N-B04 先輩の学歴', table(['話を聞きたい先輩の最終学歴', sel('senior', ['大学', '大学院（修士）', '短期大学'])])),
  none('N-B05 旅行先', table(['これまでに旅行した中でいちばん好きな都道府県', sel('trip', PREFS)])),
  none('N-B06 見学したい工場', table(['見学したい工場', sel('plant', PREFS)])),
  none('N-B07 友人の学年', table(['一緒に参加する友人の学年', sel('friend', ['1年', '2年', '3年', '4年'])])),
  none('N-B08 私立の病院', table(['実習先の病院の種別', rad('hospital', ['国立', '公立', '私立'])])),
  none('N-B09 五十音のクイズ', table(['好きなひらがな', sel('letter', Array.from('あいうえおかきくけこさしすせそたちつてとなにぬねの'))])),
  none('N-B10 卒業の条件', table(['卒業研究は必修ですか', rad('must', ['はい', 'いいえ'])], ['卒業旅行の予定はありますか', rad('trip', ['あり', 'なし'])])),
  none('N-B11 可否', table(['転勤は可能ですか', rad('move', ['はい', 'いいえ'])], ['運転業務に抵抗はありますか', rad('drive', ['はい', 'いいえ'])])),
  none('N-B12 免許の意思', table(['入社までに運転免許を取得する意思はありますか', rad('will', ['はい', 'いいえ'])])),
  none('N-B13 否定の質問', table(['留学の経験がない理由', t('why')], ['アルバイトをしていない理由', t('whynot')])),
  none('N-B14 同居', table(['ご家族と同居していますか', rad('together', ['同居', '別居'])], ['扶養家族の有無', rad('dep', ['有', '無'])])),
  none('N-B15 同じ住所の同居人', table(['同居人', '<label><input type="checkbox" name="mate">同じ住所に家族が住んでいる</label>'])),
  none('N-B16 前回と同じ', table(['面接会場', '<label><input type="checkbox" name="again">前回と同じ住所の会場を希望する</label>'])),

  // ---- N-C 本人確認・お金・セキュリティ ----
  none('N-C01 振込先', part('振込先口座', ['銀行名', t('bank')], ['支店名', t('branch')], ['口座番号', t('account')], ['口座種別', sel('type', ['普通', '当座'])])),
  none('N-C02 身分証', part('本人確認', ['マイナンバー', t('myno')], ['パスポート番号', t('passport')], ['運転免許証の番号', t('license')], ['在留カード番号', t('card')])),
  none('N-C03 秘密の質問', part('秘密の質問', ['母親の旧姓', t('mother')], ['出身小学校の名前', t('school')], ['最初に飼ったペットの名前', t('pet')])),
  none('N-C04 認証コード', table(['メールに届いた認証コード', t('mailcode')], ['SMS（携帯電話）に届いた確認コード', t('smscode')])),
  none('N-C05 画像認証', table(['画像の文字を入力してください', t('captcha')], ['画像の数字', t('digits')])),
  none('N-C06 招待コード', table(['大学から配布された紹介コード', t('invite')], ['学校コード', t('sc')], ['資格試験の受験番号', t('exam')])),
  none('N-C07 クレジットカード', part('検定料のお支払い', ['カード番号', t('cc')], ['有効期限（月/年）', t('exp')], ['セキュリティコード', t('cvc')])),
  none('N-C08 英語の番号', table(['Passport number', t('passport')], ['Student ID number', t('sid')], ['Verification code sent to your email', t('code')], ['Bank name', t('bank')])),
  ...(['phone', 'birthDate', 'school'] as const).map((ai) =>
    none(`N-C09 本人確認の欄：Sophon が ${ai} と答えても入れない`, IDENTITY, {}, { ai }),
  ),

  // ---- N-D 人・サイトが先に入れた値 ----
  none('N-D01 人が選んだ文理のラジオ', table(['文理区分', rad('v', ['文系', '理系'])]), { 'radio:v': '理系' }, {
    setup: (root) => root.querySelector<HTMLInputElement>('[value="理系"]')!.click(),
  }),
  none('N-D02 人が選んだ性別のラジオ', table(['性別', rad('v', ['男性', '女性', '回答しない'])]), { 'radio:v': '回答しない' }, {
    setup: (root) => root.querySelector<HTMLInputElement>('[value="回答しない"]')!.click(),
  }),
  none(
    'N-D04 登録済み（selected）の卒業年',
    table(['卒業年', '<select name="v"><option value="">--</option><option>2026</option><option selected>2027</option></select>']),
    { '[name=v]': '2027' },
  ),
  none('N-D06 人がはずした「現住所と同じ」', part('休暇中の連絡先', ['住所', '<label><input type="checkbox" name="same" checked>現住所と同じ</label>'], ['郵便番号', t('zip')]), { '[name=same]': false, '[name=zip]': '530-0001' }, {
    setup(root) {
      root.querySelector<HTMLInputElement>('[name=same]')!.click();
      root.querySelector<HTMLInputElement>('[name=zip]')!.value = '530-0001';
    },
  }),
  none('N-D07 空白だけの初期値', table(['大学名', '<input type="text" name="v" value="　">']), { '[name=v]': 'サンプル大学' }),
  none('N-D08 登録済みの数字 0', table(['TOEIC', '<input type="number" name="v" value="0">']), { '[name=v]': '0' }),

  // ---- N-E 今までにない HTML の作り ----
  none(
    'N-E01 文章の穴うめ（前後の文字で入れ違うので入れない）',
    `<p>私は ${t('school')} 大学 ${t('faculty')} 学部に在籍する ${t('name')} です。</p>`,
  ),
  none(
    'N-E02 role="table" の表',
    `<div role="table"><div role="row"><span role="rowheader">大学名</span><span role="cell">${t('a')}</span></div><div role="row"><span role="rowheader">学部</span><span role="cell">${t('b')}</span></div></div>`,
    { '[name=a]': 'サンプル大学', '[name=b]': '経済学部' },
  ),
  none(
    'N-E03 番号つきのリスト（ol）',
    `<ol><li>大学名<br>${t('a')}</li><li>学部<br>${t('b')}</li><li>自由記述<br>${t('c')}</li></ol>`,
    { '[name=a]': 'サンプル大学', '[name=b]': '経済学部' },
  ),
  none(
    'N-E05 縦書き',
    `<div style="writing-mode:vertical-rl"><label>大学名 ${t('a')}</label><label>学部 ${t('b')}</label></div>`,
    { '[name=a]': 'サンプル大学', '[name=b]': '経済学部' },
  ),
  none(
    'N-E06 RTL の枠',
    `<div dir="rtl"><label>大学名 ${t('a')}</label></div>`,
    { '[name=a]': 'サンプル大学' },
  ),
  none(
    'N-E07 設問番号と項目名が別の列',
    `<table><colgroup><col><col><col></colgroup><tr><th>Q1</th><th>大学名</th><td>${t('a')}</td></tr><tr><th>Q2</th><th>学部</th><td>${t('b')}</td></tr></table>`,
    { '[name=a]': 'サンプル大学', '[name=b]': '経済学部' },
  ),
  none(
    'N-E08 行と列を入れかえた学歴の表',
    `<table><tr><th></th><th>高校</th><th>大学</th></tr><tr><th>学校名</th><td>${t('h')}</td><td>${t('u')}</td></tr></table>`,
    { '[name=h]': 'サンプル高等学校', '[name=u]': 'サンプル大学' },
  ),
  none('N-E09 選ぶ形（multiple）の勤務地', table(['赴任したことのある都道府県', `<select name="v" multiple>${PREFS.map((p) => `<option>${p}</option>`).join('')}</select>`])),
  none('N-E10 絞り込みの欄', `<div role="search"><label>都道府県で説明会を絞り込む ${sel('filter', PREFS)}</label><label>大学名で先輩を検索 ${t('find')}</label></div>`),
  none('N-E11 マイページの中の問い合わせ', part('お問い合わせ', ['件名', t('subject')], ['お問い合わせの種類', sel('kind', ['住所の変更', 'メールアドレスの変更', 'その他'])], ['内容', area('body')])),

  // ---- N-F 繰り返しの表・前の区切りの引きずり ----
  none('N-F01 家族の表', `<h3>家族構成</h3>${grid(['氏名', '年齢', '職業', '同居'], ['name', 'age', 'job', 'live'], 3)}`),
  none('N-F02 受賞の表', `<h3>受賞歴</h3>${grid(['名称', '主催', '年月'], ['title', 'host', 'date'])}`),
  none('N-F03 研究室の帯のあとの自由な表', `<h3>ゼミ・研究室</h3>${table(['研究室名', t('lab')])}${grid(['項目', '内容', '備考'], ['k', 'v', 'memo'])}`, { '[name=lab]': 'サンプルゼミ' }),
  none('N-F04 学校の帯のあとの番号だけの行', part('在籍学校情報', ['大学名', t('school')]) + table(['(1)', t('a')], ['(2)', t('b')]), { '[name=school]': 'サンプル大学' }),
  none('N-F05 住所の帯のあとの番号だけの行', part('現住所', ['住所', t('addr')]) + '<p>これまでに住んだことのある国と期間を、新しいものから順に、最大 2 つまで教えてください。長期の旅行は含みません。</p>' + table(['(1)', t('a')], ['(2)', t('b')]), {
    '[name=addr]': '東京都渋谷区神南1-2-3　サンプルマンション101',
  }),
  none('N-F06 氏名の帯のあとの長い設問', part('氏名', ['氏名', t('name')]) + '<p>あなたを動物にたとえると何でしょうか。思いついたものを、理由は書かずに一言でお答えください。周りの人に聞いてもかまいません。</p>' + t('animal'), {
    '[name=name]': '山田　太郎',
  }),
  none('N-F07 資格の取得年月の表', `<h3>資格</h3>${grid(['資格名', '取得年月'], ['q', 'd'], 3)}`),
  none('N-F08 プロジェクトの表', `<h3>学生時代の活動</h3>${grid(['プロジェクト名', '担当', '人数', '期間'], ['p', 'r', 'n', 'term'])}`),
];

// ---- N-G 対照：止める言葉に似ていても、入るのが正しい欄 ----
const ok = (name: string, head: string, value: string, body = t('v')): Case => none(`N-G ${name}`, table([head, body]), { '[name=v]': value });
CASES.push(
  ok('認証コードの送り先のメール', '認証コードを受け取るメールアドレス', 'taro@example.com'),
  ok('確認コードの送り先の携帯', '確認コードを送る携帯電話番号', '090-1234-5678'),
  ok('選考中に連絡が取れる電話', '選考中に連絡が取れる電話番号', '090-1234-5678'),
  ok('会場からの連絡用の電話', '説明会当日に連絡が取れる携帯電話番号', '090-1234-5678'),
  ok('書類の送付先の住所', '書類送付先住所', '東京都渋谷区神南1-2-3　サンプルマンション101'),
  ok('本人の最寄り駅', '自宅の最寄り駅', 'サンプル'),
  ok('ニックネーム不可の氏名', '氏名（ニックネームは不可）', '山田　太郎'),
  ok('副専攻を除く学科', '学科名（副専攻は含みません）', '経済学科'),
  ok('転学部した人への注意つきの学部', '学部名（転学部した方は現在の学部）', '経済学部'),
  ok('学校名', '大学名（学校コードは不要です）', 'サンプル大学'),
  ok('趣味', '趣味', '読書'),
  ok('免許の有無', '運転免許', '普通自動車第一種運転免許'),
  ok('研究テーマ', '研究テーマ', 'サンプルの研究'),
  ok('アルバイト経験', 'アルバイト経験', 'カフェのアルバイト'),
  ok('留学経験', '留学経験', 'カナダに3か月'),
  ok('希望勤務地', '希望勤務地', '東京都', sel('v', PREFS)),
  ok('現住所の都道府県', '現住所の都道府県', '東京都', sel('v', PREFS)),
  ok('本人の性別', '性別', '男性', sel('v', ['男性', '女性'])),
  ok('本人の文理', '文理区分', '文系', sel('v', ['文系', '理系'])),
  ok('本人の学校区分', '最終学歴', '大学', sel('v', ['大学', '大学院（修士）', '短期大学'])),
  ok('勤務先', '現在の勤務先', 'サンプル商事'),
  ok('語学', '英語以外の語学', '中国語'),
);
