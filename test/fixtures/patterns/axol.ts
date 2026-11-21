import type { Case } from '../cases';

/**
 * axol のマイページのエントリーシート（JASM、2026-11-19）。設問ごとの枠の中に、文章の見出し（form__item__text）と欄が並ぶ。
 * 選んだ答えによって、隠れていた欄が出てくる（高校の卒業区分・取得予定の学位・その他の言語など）。
 * 本物のページから作りを写した（属性・年の選択肢は減らした）。値はテスト用のプロフィール
 */
const years = Array.from({ length: 33 }, (_, i) => 1996 + i)
  .map((y) => `<option value="${y}">${y}</option>`)
  .join('');
const months = Array.from({ length: 12 }, (_, i) => `<option value="${i + 1}">${String(i + 1).padStart(2, '0')}</option>`).join('');
const req = (r: boolean) => (r ? '<strong class="need__sub">必須</strong> ' : ' ');
const hide = (h: boolean) => (h ? ' style="display:none"' : '');

const text = (n: number, q: string, o: { r?: boolean; h?: boolean } = {}) =>
  `<div class="form__item memo${n}_line"${hide(!!o.h)}><div class="form__item__group fb_checkpoint"><label class="memo__wrap" aria-labelledby="memo_item_${n}"><div id="memo_item_${n}" class="form__item__text">${req(!!o.r)}${q}</div><input class="memo__text" type="text" name="memo${n}"></label></div></div>`;
const area = (n: number, q: string, limit = '') =>
  `<div class="form__item memo${n}_line"><div class="form__item__group fb_checkpoint"><label class="memo__wrap" aria-labelledby="memo_item_${n}"><div id="memo_item_${n}" class="form__item__text">${req(true)}<span class="memo__question">${q}</span>${limit ? `<p id="memo_support_${n}" class="support__text">${limit}</p>` : ''}</div><textarea class="memo__area" name="memo${n}"></textarea></label></div></div>`;
const select = (n: number, q: string, opts: string[], o: { r?: boolean; h?: boolean } = {}) =>
  `<div class="form__item memo${n}_line"${hide(!!o.h)}><div class="form__item__group fb_checkpoint"><label class="memo__wrap"><div id="memo_item_${n}" class="form__item__text">${req(!!o.r)}${q}</div><span class="select_wrap"><select class="memo__select" aria-labelledby="memo_item_${n}" name="memo${n}"><option value="">（選択してください）</option>${opts.map((t, i) => `<option value="${n * 100 + i}">${t}</option>`).join('')}</select></span></label></div></div>`;
const radio = (n: number, q: string, opts: string[], o: { h?: boolean } = {}) =>
  `<div class="form__item memo${n}_line"${hide(!!o.h)}><div class="form__item__group fb_checkpoint"><div class="memo__wrap" role="radiogroup" aria-labelledby="memo_item_${n}"><div id="memo_item_${n}" class="form__item__text">${req(true)}${q}</div><div class="memo__radio__wrap">${opts.map((t) => `<label><input class="memo__radio" name="memo${n}" type="radio"><span>${t}</span></label>`).join('')}</div></div></div></div>`;
const checks = (n: number, q: string, opts: string[]) =>
  `<div class="form__item memo${n}_line"><div class="form__item__group fb_checkpoint"><div class="memo__wrap" role="group" aria-labelledby="memo_item_${n}"><div id="memo_item_${n}" class="form__item__text">${req(true)}${q}</div><span class="memo__checkbox" name="memo${n}">${opts.map((t) => `<label><input name="memo${n}[]" namealias="memo${n}" type="checkbox"><span>${t}</span></label>`).join('')}</span></div></div></div>`;
const date = (n: number, q: string, o: { r?: boolean; h?: boolean } = {}) =>
  `<div class="form__item memo${n}_line"${hide(!!o.h)}><div class="form__item__group fb_checkpoint"><div class="memo__wrap" role="group" aria-labelledby="memo_item_${n}"><div id="memo_item_${n}" class="form__item__text">${req(!!o.r)}${q}</div><span class="memo__date6" name="memo${n}"><label class="select_wrap"><span class="sr-only">年</span><select class="memo__date6 fb_dateElement_Y" name="memo${n}_Y" namealias="memo${n}"><option value="" aria-label="選択してください">--</option>${years}</select></label><span aria-hidden="true">年 </span><label class="select_wrap"><span class="sr-only">月</span><select class="memo__date6 fb_dateElement_m" name="memo${n}_m" namealias="memo${n}"><option value="" aria-label="選択してください">--</option>${months}</select></label><span aria-hidden="true">月</span></span></div></div></div>`;
const block = (title: string, items: string[]) =>
  `<div class="form__item"><div class="form__item__title__wrap"><div class="form__item__title">${title}</div></div><div class="form__item__multi">${items.join('')}</div></div>`;

const LEVELS = ['ほとんど経験なし（Not much experience）', '日常使用可能レベル（Conversational Level)', 'ビジネス使用レベル（Business Level)', 'ネイティブレベル（Native Level）'];
const level = (n: number, q: string, r = true, h = false) => select(n, q, LEVELS, { r, h });

const HTML = `<form><section>
${block('設問 1', [
  `<div class="form__item memo241_line"><div class="form__item__group fb_checkpoint"><div class="memo__wrap"><div id="memo_item_241" class="form__item__text"><strong class="need__sub">必須</strong> 顔写真をアップロードしてください。<br> ・アップロードできる画像サイズは最大4MBまでとなります。</div><div class="upload__wrap"><input aria-labelledby="memo_item_241" type="file" name="memo241"></div></div></div></div>`,
])}
${block('設問 2', [
  radio(142, '高校卒業に関して以下の設問より、ご回答をお願いします。<br>', ['卒業済み', '中退', '高卒認定試験取得済み', '高専卒業/在籍']),
  text(143, ' 在籍していた高校名を入力してください。<br> ※海外の高校に在籍していた場合は英語名にて記入をお願いします。<br> またかっこ書きで所在地（都市名, 国名）も記入してください。<br> ※高専（本科）卒業・在籍の方は高専本科の情報を記入ください。<br>', { h: true }),
  date(144, ' 高校入学年月を西暦で入力してください。<br> ※高専（本科）卒業・在籍の方は高専本科の情報を記入ください。 ', { h: true }),
  date(145, ' 高校卒業年月を西暦で入力してください。<br> ※高専（本科）卒業・在籍の方は高専本科の情報を記入ください。 ', { h: true }),
  date(146, ' 高校を中退された年月を西暦で入力してください。<br> 高等学校卒業認定試験合格の方は合格年月を入力してください。 ', { h: true }),
])}
${block('設問 3', [
  select(141, '取得予定の学歴を以下より選択してください。<br> ※卒業時点での取得予定の学位、もしくはそれに等しいものを選択してください<br> PhD：博士<br> MST：修士(Master)<br> BCH：学士 (Bachelor)<br> Kosen-honka: 高専（本科）<br> Kosen-senkouka:高専（専攻科）<br> Associates：短期大学<br> Diploma:専門学校<br>', ['PhD', 'MST', 'BCH', 'Kosen-senkouka', 'Kosen-honka', 'Associates', 'Diploma', 'Others'], { r: true }),
  text(147, ' 短期大学・専門学校名を<span>日本語表記</span>で入力してください。<br> [例]●●●短期大学●●学部●●学科 ', { h: true }),
  text(148, ' 短期大学・専門学校名を<span>英語表記</span>で入力してください。<br> ※学部名や学科名、コース名など全てご入力ください ', { h: true }),
  date(149, ' 短期大学・専門学校入学年月を西暦で入力してください。 ', { h: true }),
  date(150, ' 短期大学・専門学校卒業年月を西暦で入力してください。 ', { h: true }),
  text(151, ' 高等専門学校名・本科を<span>日本語表記</span>で入力してください。<br> [例]●●●高等専門学校●●学科 ', { h: true }),
  text(152, ' 高等専門学校名・本科を全て<span>英語表記</span>で入力してください。 ', { h: true }),
  date(153, ' 高等専門学校入学年月を西暦で入力してください。 ', { h: true }),
  date(154, ' 高等専門学校卒業年月を西暦で入力してください。 ', { h: true }),
  text(155, '<u>★専攻科の方のみ回答ください。</u><br> 高等専門学校名と専攻科を<span>日本語表記</span>で入力してください。<br> [例]●●●高等専門学校●●専攻 ', { h: true }),
  text(156, ' 高等専門学校名・専攻科を全て<span>英語表記</span>で入力してください。<br>', { h: true }),
  date(157, ' 高等専門学校専攻科入学年月を西暦で入力してください。<br>', { h: true }),
  date(158, ' 高等専門学校専攻科卒業年月を西暦で入力してください。<br>', { h: true }),
  text(159, ' 学士課程の大学名（学部・学科を含む）を<span>日本語表記</span>で入力してください。<br> [例]●●●大学●●学部●●学科 ', { h: true }),
  text(160, ' 学士課程の<span><b>大学名・学部・学科</b></span>を全て<b><span>英語表記</span></b>で入力してください。 ', { h: true }),
  date(161, ' 学士課程の大学入学年月を西暦で入力してください。<br> ※大学院の方は卒業大学の入学年月を入力してください。 ', { h: true }),
  date(162, ' 学士課程の大学卒業年月を西暦で入力してください。<br> ※大学院の方は卒業大学の卒業年月を入力してください。 ', { h: true }),
  text(163, '<b>大学院名・研究科・専攻等（修士課程）を<span>日本語表記</span>で入力してください。</b><br> [例]●●●大学院●●研究科●●専攻 ', { h: true }),
  text(165, '<b>大学院名（修士課程）・研究科・専攻を全て<span>英語表記</span>で入力してください。</b>', { h: true }),
  date(166, ' 大学院（修士課程）入学年月を西暦で入力してください。 ', { h: true }),
  date(167, ' 大学院（修士課程）卒業年月を西暦で入力してください。 ', { h: true }),
  text(195, '<b>大学院名(博士後期課程)・研究科・専攻を入力してください。</b><br> [例]●●●大学院●●研究科●●専攻 ', { h: true }),
  text(196, '<b>大学院名（博士後期課程）・研究科・専攻を全て<span>英語表記</span>で入力してください。</b>', { h: true }),
  date(197, ' 大学院(博士後期課程)入学年月を西暦で入力してください。 ', { h: true }),
  date(198, ' 大学院(博士後期課程)卒業年月を西暦で入力してください。 ', { h: true }),
  `<div class="form__item memo199_line"><div class="form__item__group fb_checkpoint"><label class="memo__wrap" aria-labelledby="memo_item_199"><div id="memo_item_199" class="form__item__text"> 編入や留学、休学などの経験、その他学歴について補足事項があれば、こちらに期間とともに詳細を記載してください。<br> 【記入例】<br> 留学：XXXX大学XXX学部XXX学科（アメリカ）：OOOO年OO月～OOOO年OO月 </div><textarea class="memo__area" name="memo199"></textarea></label></div></div>`,
])}
${block('設問 4', [
  text(200, ' 現在所属しているゼミ・研究室名を入力してください。 '),
  text(254, ' 現在所属しているゼミ・研究室の教授名をご記入ください。 '),
  select(202, 'ご自身の専攻内容に近いものをご選択ください。 ', ['Mechanical Engineering 機械工学', 'Automation and Control 自動化・制御', 'Electric/Electronical Engineering 電気・電子工学', 'Other Engineering その他工学系', 'Arts 文系', 'Others その他'], { r: true }),
  text(203, '研究テーマを<span>日本語表記</span>でご記入ください。<br> ※研究室および研究テーマが未決定の方は、これまで勉強してきたことをご記入ください。<br> ※大学院生の方は学部時代のではなく、<span>ご自身の最新の研究テーマ</span>についてご記入ください ', { r: true }),
  text(204, '研究テーマを<span>英語表記</span>でご記入ください。 ', { r: true }),
  area(205, '研究内容の詳細をご記入ください。<br> ※未決定の場合は、研究予定や専攻内容、学生時代に力を入れて勉強したことなどを記入してください。', '400文字以下'),
  select(206, ' JASM社員もしくは内定者の推薦にて応募される方は、以下にチェックをお願い致します。 ', ['JASM社員/内定者の推薦で応募する']),
  text(207, '推薦者のお名前を記入してください<br> ※JASM社員/内定者の場合は、推薦をもらうJASM社員の部署名、もしくは内定者の所属も記載してください ', { r: true, h: true }),
])}
${block('設問 5', [
  `<div class="form__item memo208_line"><div class="form__item__group fb_checkpoint"><label class="memo__wrap" aria-labelledby="memo_item_208"><div id="memo_item_208" class="form__item__text"><span class="memo__question">TOEICのスコアをお持ちの方は、スコアを入力してください。</span><p id="memo_support_208" class="support__text">3桁以下</p></div><input class="memo__num" type="text" name="memo208"></label></div></div>`,
  level(210, '英語のリスニングのレベルについて下記から一つ選んでください。 '),
  level(211, '英語のスピーキングのレベルについて下記から一つ選んでください。 '),
  level(212, '英語のリーディングのレベルについて下記から一つ選んでください。 '),
  level(213, '英語のライティングのレベルについて下記から一つ選んでください。 '),
  `<div class="form__item memo209_line"><div class="form__item__group fb_checkpoint"><label class="memo__wrap" aria-labelledby="memo_item_209"><div id="memo_item_209" class="form__item__text"> TOEIC以外の語学に関する資格・スコアをお持ちの方は、その内容を入力してください。 </div><textarea class="memo__area" name="memo209"></textarea></label></div></div>`,
  level(318, ' 日本語のリスニングのレベルについて下記から一つ選んでください。<br> ※外国籍の方は必ずご回答ください。 ', false),
  level(319, ' 日本語のスピーキングのレベルについて下記から一つ選んでください。<br> ※外国籍の方は必ずご回答ください。 ', false),
])}
${block('設問 6', [
  radio(215, 'その他の言語①について：英語以外にその他の言語を使用できる場合は「はい」を回答してください。<br> ※その他言語のレベルについて回答をお願いします。 ', ['はい', 'いいえ']),
  text(216, 'その他言語①で使用できる言語名を記入してください<br> 記入例：フランス語 ', { r: true, h: true }),
  level(218, 'その他言語①のリスニングのレベルについて下記から一つ選んでください。 ', true, true),
])}
${block('設問 8', [
  checks(230, '<span class="memo__question">JASMを選んだ理由を以下の中から上位３つをご選択ください。<br> ※選択した項目を踏まえ志望動機をご入力ください。</span><p class="support__text">3つ</p>', ['半導体業界', '将来性', '社風', '福利厚生', '職務内容', 'その他']),
  text(231, '「その他」を選んだ方は詳細を入力してください。 ', { r: true }),
  area(232, '学生時代に最も打ち込んだことを記入してください。', '400文字以下'),
  area(233, '自己PRをご記入ください。（長所と短所を含む）', '400文字以下'),
  area(235, '志望動機をご記入ください。', '400文字以下'),
  area(234, '他企業のインターンシップ/アルバイト/部活・クラブ/留学/社会人経験等あれば(期間等含む)教えてください。<br> ※キーワードで簡潔にまとめてください', '130文字以下'),
  checks(253, '興味があるポジションを選択してください。<br> ※複数選択可能 ', ['PE', 'EE', 'FAC']),
  area(236, '入社後挑戦したい仕事をご記入ください。(例：興味があるポジションとその理由、入社後どうなっていきたいか)', '400文字以下'),
  `<div class="form__item memo237_line"><div class="form__item__group fb_checkpoint"><label class="memo__wrap" aria-labelledby="memo_item_237"><div id="memo_item_237" class="form__item__text"><strong class="need__sub">必須</strong> 当社以外で選考に応募された企業（今後応募予定も含む）を教えてください。<br> 会社名と希望職種、希望勤務地（希望された場合）をご回答ください。<br> ※応募済み・応募予定がない場合は『なし』と記入してください。 </div><textarea class="memo__area" name="memo237"></textarea></label></div></div>`,
])}
${block('設問 9', [
  radio(238, '熊本での就業は可能でしょうか。 ', ['はい', 'いいえ']),
  date(239, '内定となった場合のJASMに入社可能な年月をご記入ください。 ', { r: true }),
  radio(242, 'TSMCのポジション（勤務地：台湾）に興味がありますか？ ', ['はい', 'いいえ']),
])}
${block('設問 11', [
  select(255, 'Microsoft Excelの経験について、当てはまるものを選択ください。 ', ['初級レベル：データ入力、四則演算、SUM/AVERAGEなどの基本関数、簡単なグラフ作成(棒グラフ・円グラフなど)ができる', '中級レベル：IF/VLOOKUP関数の活用、データベース、ピボットテーブル、グラフ(複合グラフなど)の作成ができる', '上級レベル：分析資料作成、VBA、マクロ操作ができる'], { r: true }),
  select(258, 'Microsoft Outlookの経験について、当てはまるものを選択ください。 ', ['使用経験なし', 'メール機能のみ使用経験あり', 'メールと予定表の使用経験あり'], { r: true }),
])}
</section><div class="form__bottom"><button class="btn md other save" name="tempsave" type="submit" value="一時保存する">一時保存する</button><button class="btn md action next" name="confirm" type="submit" value="確認画面へ進む">確認画面へ進む</button></div></form>`;

/** 答えによって欄を出す（本物は axol の JS）。高校の卒業区分・取得予定の学位・推薦・その他の言語 */
function conditional(root: HTMLElement) {
  const show = (ns: number[], on: boolean) =>
    ns.forEach((n) => {
      const line = root.querySelector<HTMLElement>(`.memo${n}_line`);
      if (line) line.style.display = on ? '' : 'none';
    });
  const radioText = (n: number) => root.querySelector<HTMLInputElement>(`[name=memo${n}]:checked`)?.parentElement?.textContent ?? '';
  const selText = (n: number) => {
    const s = root.querySelector<HTMLSelectElement>(`[name=memo${n}]`)!;
    return s.options[s.selectedIndex]?.text ?? '';
  };
  const update = () => {
    const hs = radioText(142);
    show([143, 144], !!hs);
    show([145], hs === '卒業済み' || hs === '高専卒業/在籍');
    show([146], hs === '中退' || hs === '高卒認定試験取得済み');
    const deg = selText(141);
    show([147, 148, 149, 150], deg === 'Associates' || deg === 'Diploma');
    show([151, 152, 153, 154], /^Kosen/.test(deg));
    show([155, 156, 157, 158], deg === 'Kosen-senkouka');
    show([159, 160, 161, 162], ['PhD', 'MST', 'BCH'].includes(deg));
    show([163, 165, 166, 167], ['PhD', 'MST'].includes(deg));
    show([195, 196, 197, 198], deg === 'PhD');
    show([207], !!selText(206).replace('（選択してください）', ''));
    show([216, 218], radioText(215) === 'はい');
  };
  root.addEventListener('change', update);
}

export const CASES: Case[] = [
  {
    name: 'X-01 axol のエントリーシート（JASM）：設問の枠・文章の見出し・答えで出てくる欄',
    html: HTML,
    setup: conditional,
    profile: {
      highSchool: 'サンプル高等学校',
      highSchoolAdmission: '2018-04',
      highSchoolGraduation: '2021-03',
      lab: 'サンプル研究室',
      advisor: '佐藤一郎',
      researchTheme: 'サンプルの研究',
      toeic: '800',
    },
    expect: {
      'radio:memo142': '卒業済み',
      '[name=memo143]': 'サンプル高等学校',
      '[name=memo144_Y]': '2018',
      '[name=memo144_m]': '4',
      '[name=memo145_Y]': '2021',
      '[name=memo145_m]': '3',
      '[name=memo146_Y]': '',
      // 大学の人は BCH（学士）。選ぶと学士課程の欄が出る
      '[name=memo141]': 'BCH',
      '[name=memo147]': '',
      '[name=memo151]': '',
      '[name=memo159]': 'サンプル大学経済学部経済学科',
      // 英語表記の欄には日本語を入れない
      '[name=memo160]': '',
      '[name=memo161_Y]': '2022',
      '[name=memo161_m]': '4',
      '[name=memo162_Y]': '2026',
      '[name=memo162_m]': '3',
      '[name=memo163]': '',
      '[name=memo166_Y]': '',
      // 留学・休学などの補足の欄に、学歴をまるごと入れない
      '[name=memo199]': '',
      '[name=memo200]': 'サンプル研究室',
      '[name=memo254]': '佐藤一郎',
      '[name=memo203]': 'サンプルの研究',
      '[name=memo204]': '',
      // 「研究内容の詳細」（400文字）にテーマの題名だけを入れない
      '[name=memo205]': '',
      '[name=memo206]': '',
      '[name=memo208]': '800',
      '[name=memo210]': '',
      'radio:memo215': '',
      '[name=memo231]': '',
      '[name=memo232]': '',
      '[name=memo237]': '',
      'radio:memo238': '',
      '[name=memo239_Y]': '',
      'radio:memo242': '',
      '[name=memo255]': '',
    },
  },
];

/**
 * axol の登録フォーム（Rapidus、2026-11-19）。「現住所」の大きな枠に aria-labelledby で見出しが付き、その中に
 * 「郵便番号」「都道府県」などの小さな見出しと欄が並ぶ。郵便番号の 2 つの欄にはラベルがない。
 * 郵便番号の欄に市区町村が入った。日本国外の人用の郵便番号の欄は隠れている
 */
const PREF_OPTS = '<option value="">（選択してください）</option><option value="1">北海道</option><option value="13">東京都</option><option value="27">大阪府</option><option value="99">日本国外</option>';
const sub = (title: string, body: string, caption = '') =>
  `<div class="form__item item__input"><div class="form__item__title__wrap"><div class="form__item__title">${title}</div><strong class="need__sub">必須</strong>${caption ? `<span class="caption__text">${caption}</span>` : ''}</div><div class="form__item__group fb_checkpoint">${body}</div></div>`;
const RAPIDUS = `<form><section><h2 class="form__title"> 基本情報 </h2><div class="form__wrap">
<div class="form__item" aria-labelledby="item_kanji"><div id="item_kanji" class="form__item__title__wrap"><div class="form__item__title">漢字氏名</div></div><div class="need__item"><strong class="mark">必須</strong></div><div class="form__item__group type__name fb_checkpoint"><label><span>漢字姓</span><input size="10" placeholder="漢字姓" type="text" name="kanji_sei"></label><label><span>漢字名</span><input size="10" placeholder="漢字名" type="text" name="kanji_na"></label></div></div>
<div class="form__item" aria-labelledby="item_kana"><div id="item_kana" class="form__item__title__wrap"><div class="form__item__title">カナ氏名</div></div><div class="need__item"><strong class="mark">必須</strong></div><div class="form__item__group type__name fb_checkpoint"><label><span>カナ姓</span><input size="10" placeholder="カナ姓" type="text" name="kana_sei"></label><label><span>カナ名</span><input size="10" placeholder="カナ名" type="text" name="kana_na"></label></div></div>
<div class="form__item" aria-labelledby="item_jushog"><div id="item_jushog" class="form__item__title__wrap"><div class="form__item__title">現住所</div></div><div class="need__item"><strong class="mark">必須</strong></div><div class="form__item__multi jusho_g">
<div class="notice__wrap"><p class="notice__example">日本国外の場合はチェックしてください。</p><label><input name="kaigaig" type="checkbox"><span>日本国外の場合</span></label></div>
<div class="form__item item__input"><div class="form__item__title__wrap"><div class="form__item__title">郵便番号</div><strong class="need__sub">必須</strong></div><div class="form__item__group"><div class="jsJushoKaigaiG type__postal kaigai__g fb_checkpoint" style="display:none"><input size="20" placeholder="郵便番号" type="text" name="yubing_kaigai"></div><div class="jsJushoJapanG type__postal fb_checkpoint"><span name="yubing"><input name="yubing_h" namealias="yubing" type="text" size="3"> - <input name="yubing_l" namealias="yubing" type="text" size="4"></span><input type="button" class="btn sm other search_g" value="郵便番号から検索"></div></div></div>
${sub('都道府県', `<span class="select_wrap"><select id="keng" name="keng">${PREF_OPTS}</select></span>`)}
${sub('市区郡町村', '<input size="30" placeholder="現住所(市区郡町村)" type="text" name="jushog1">')}
${sub('町域・番地', '<input size="30" placeholder="現住所(町域・番地)" type="text" name="jushog2">', '記入例 ３－３－３')}
${sub('建物名・部屋番号', '<input size="30" placeholder="現住所(建物名・部屋番号)" type="text" name="jushog3">', '記入例 〇〇〇マンション１２３号室')}
</div></div></div></section></form>`;

CASES.push({
  name: 'X-02 axol の登録フォーム（Rapidus）：「現住所」の枠の中の、ラベルのない郵便番号の 2 つの欄',
  html: RAPIDUS,
  expect: {
    '[name=kanji_sei]': '山田',
    '[name=kanji_na]': '太郎',
    '[name=kana_sei]': 'ヤマダ',
    '[name=kana_na]': 'タロウ',
    '[name=kaigaig]': false,
    '[name=yubing_kaigai]': '',
    '[name=yubing_h]': '150',
    '[name=yubing_l]': '0041',
    '[name=keng]': '東京都',
    '[name=jushog1]': '渋谷区',
    '[name=jushog2]': '神南1-2-3',
    '[name=jushog3]': 'サンプルマンション101',
  },
});
