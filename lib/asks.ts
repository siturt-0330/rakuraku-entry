import type { FieldDescriptor } from './extract';
import type { FieldKey } from './fieldKeys';
import { norm } from './japanese';
import { stripTargets } from './target';

/*
 * 見出しが「その項目そのもの」を聞いているかの判定。
 *
 * rules.ts は見出しに含まれる単語で項目の候補を出す。それだけでは「携帯電話の機種」に電話番号、「集合場所の住所」に自宅の住所が入る。
 * ここでは見出しの中身の言葉（漢字・カタカナ・英字）が、その項目の言葉（ITEMS）か、どの欄にも付く言葉（COMMON）で
 * すべて説明できるかを見る。知らない言葉が残れば入れない（禁止する言葉を並べない）。
 *
 *   yes   … すべて説明できる → ルールだけで入れる
 *   maybe … 最後は項目の言葉で、知らない言葉はその前に付くだけ（「〇〇の住所」）→ Sophon が同じ答えなら「確認」付きで入れる
 *   no    … 別のものを聞いている（「住所の〇〇」）→ Sophon がそう答えても入れない
 */
export type Asks = 'yes' | 'maybe' | 'no';

type Family =
  | 'name' | 'birth' | 'gender' | 'nationality' | 'photo' | 'email' | 'phone' | 'place' | 'station' | 'relation'
  | 'schoolType' | 'bunri' | 'school' | 'term' | 'status' | 'lab' | 'theme' | 'highSchool' | 'history'
  | 'license' | 'english' | 'language' | 'qualification' | 'pc' | 'club' | 'abroad' | 'work' | 'hobby' | 'url'
  | 'location' | 'job' | 'request' | 'discovery' | 'career' | 'salary' | 'joining';

/** 項目の言葉と、その項目の見出しにだけ付いてよい言葉（長い言葉を先に書く） */
const ITEMS: Record<Family, [item: string, extra?: string]> = {
  name: [
    'full ?name|last ?name|first ?name|family ?name|given ?name|middle ?name|surname|name|furigana|kana|kanji|katakana|hiragana|romaji|roman|alphabet|氏名|名前|姓名|苗字|名字|フリガナ|フリカナ|ふりがな|よみがな|読み仮名|読みがな|振り仮名|ローマ字|アルファベット|セイ|メイ|せい|めい|カナ|かな|姓|氏|名',
    '戸籍|旧字|表記|英字|英語|漢字|読み|緊急(時|連絡先)?|連絡先',
  ],
  birth: ['date of birth|birth ?(date|day|year|month)?|dob|生年月日|誕生日|生まれ|生年|月日|年齢|年|月|日|age|year|month|day', '満|現在|時点|元号'],
  gender: ['gender|sex|性別|男性|女性|男|女', '戸籍'],
  nationality: ['nationality|国籍', '国'],
  photo: ['photo|image|顔写真|証明写真|写真|画像|顔', 'ファイル|アップロード|証明|履歴書'],
  email: [
    'e-? ?mail( ?address)?|mail( ?address)?|eメール|メールアドレス|メール|アドレス|ドメイン|再入力',
    'pc|パソコン|携帯電話|携帯|スマホ|モバイル|キャリア|メイン|サブ|予備|個人|ログイン|id|受信|受取|受け取|確認|再度|認証|コード(?=.{0,4}(受|送|届))|送|届|その他|第',
  ],
  phone: [
    'phone( ?number)?|telephone|mobile|cell|tel|携帯電話|携帯番号|電話番号|電話|携帯|スマートフォン|スマホ|番号|連絡先|市外局番|市内局番|局番|加入者番号',
    '自宅|固定|緊急(時|連絡先)?|非常時|日中|昼間|繋|送|届|確認|認証|コード(?=.{0,4}(受|送|届))|帰省先|休暇中|休暇|実家|帰郷先',
  ],
  place: [
    'postal ?code|zip ?code|zip|postal|〒|prefecture|city|address( ?line)?|building|apartment|street|現住所|住所|郵便番号|郵便|都道府県|市区郡町村|市区町村|市町村|市区郡|市区|区市町村|町域|町名|地名|丁目|番地|建物名|建物|マンション|アパート|部屋番号|号室|所在地|居住地|住まい|連絡先|帰省先|帰郷先|休暇中|番号',
    '自宅|居住|住民票|実家|帰省|帰郷|休暇(期間)?中?|長期|上3桁|下4桁|前半|後半|以下|以降|送付先|送付|郵送先|郵送|届|書類|資料|送|国内|日本',
  ],
  station: ['station|最寄り駅|最寄駅|最寄り|最寄|沿線|路線名|路線|線名|駅名|駅|線', '自宅|住まい|利用|キャンパス'],
  relation: ['続柄|間柄|関係', '緊急(時|連絡先)?|連絡先|本人'],
  schoolType: [
    'school ?type|学校区分|学校種別|学校種類|学校の種類|在籍区分|学歴区分|最終学歴|学校|学歴|区分|種別|種類|課程|学位|degree',
    '大学院|大学|取得予定|取得|卒業時点|予定',
  ],
  bunri: ['文理区分|文理|文系|理系|区分', '専攻|学部|学科|分野'],
  school: [
    'university|college|school|faculty|department|major|campus|大学院|大学|学校|学部|研究科|学科|専攻|コース|学科系統|系統|学年|回生|キャンパス|設置区分|設置者|設置|国公私立|頭文字|最終学歴|学歴|校|分野',
    '学士|修士|博士(前期|後期)?|課程|正式|略称|含|短期大学|専門学校|高等専門学校|高専|都道府県|所在地|区分|文理|清音|検索|卒業|出身|読み|フリガナ|ふりがな|近|内容|系|本部',
  ],
  term: [
    'graduation|admission|graduat(e|ed|ing)|enrollment|入学|卒業|修了|進学|入卒|在籍期間|在学期間|年月日|年月|年度|年|月|日|year|month|date',
    '大学院|大学|学校|学部|研究科|学士|修士|博士(前期|後期)?|課程|最終学歴|学歴|見込み|見込|予定|取得|在籍|在学|時期|開始|終了|from|to|expected',
  ],
  status: ['卒業区分|卒業状況|卒業|修了|見込み|見込|新卒|既卒|区分|状況', '大学院|大学|学校|最終学歴|学歴|予定|年月|年|月|入卒|入学'],
  lab: ['laboratory|lab|seminar|研究室|ゼミナール|ゼミ|指導教員|指導教官|指導教授|教授|教員|教官|先生|職位|役職|職名|肩書', '指導|担当|氏名|所属|理系|該当|決'],
  theme: ['research( ?theme)?|研究テーマ|研究内容|研究課題|研究|卒業論文|卒論|修士論文|修論|テーマ', '卒業|取組|取り組|最新|日本語|概要'],
  highSchool: [
    'high ?school|高等学校|高等専門学校|出身高校|高校|高専|入学|卒業|入卒|学校|年月|年度|年|月|日',
    '本科|中高一貫校|都道府県|所在地|在籍|在学|出身|区分|状況|設問',
  ],
  history: ['education|学歴|経歴', '入学|卒業|高校|大学|以降|職歴'],
  license: ['driver.?s? ?license|license|普通自動車|自動車|運転免許|免許|普通', '第一種|取得|年月日|年月|年|月|日|種類|at限定|保有|車'],
  english: [
    'toeic( ?l ?& ?r)?|toefl( ?ibt)?|eiken|実用英語技能検定|英語検定|英検|スコア|得点|点数|score',
    'listening|reading|リスニング|リーディング|合計|最高点|最高|最新|取得|受験(年月日|年月|日)?|年月日|年月|年|月|日|級|点|英語|保有|公開|ip',
  ],
  language: ['language|外国語|語学|言語', '英語|以外|資格|能力|使用|可能|toeic|スコア|保有|検定'],
  qualification: ['qualification|certification|保有資格|資格|免許|検定', '取得|保有|名称|スコア|語学|年月|主'],
  pc: ['pcスキル|itスキル|oaスキル|プログラミング|パソコン|スキル|pc|it|oa|ソフト|ツール|言語', '使用|可能|経験|操作|能力'],
  club: ['club|部活動|部活|クラブ|サークル|課外活動|団体', '役職|役割|所属|学生時代|活動|大学|名称|経験'],
  abroad: ['study abroad|海外留学|留学', '海外|経験|期間|国|内容'],
  work: ['part-? ?time( ?job)?|アルバイト|バイト', '経験|内容|時期|期間|学生時代'],
  hobby: ['hobby|hobbies|special skills?|趣味|特技', '得意'],
  url: ['portfolio|github|url|ポートフォリオ|ホームページ|webサイト|ウェブサイト|作品|アカウント|リンク', '個人|公開|sns|web|サイト'],
  location: ['location|希望勤務地|勤務希望地|勤務地|勤務|希望|地', '第|都道府県|志望|エリア|地域|順位'],
  job: ['希望職種|志望職種|職種|希望部署|希望部門|部署|部門', '希望|志望|第|順位'],
  request: ['本人希望|希望記入|希望|要望', '本人|その他|特記|事項'],
  discovery: ['きっかけ|経緯|認知経路|媒体|知った|知り|知', '当社|弊社|貴社|本選考|採用|サイト|会社|企業|理由|方法|説明会|インターン|株式会社|dic|最初'],
  career: [
    'company|employer|現在の勤務先|現勤務先|勤務先|勤め先|会社名|会社|企業名|企業|在籍企業|現職|職務経歴|職歴|職種|雇用形態',
    '勤務|勤|在籍|直近|内容|経歴',
  ],
  salary: ['salary|希望年収|年収|給与|収入', '希望|現在|現職|直近|万円|税込'],
  joining: ['入社可能|就業可能|入社希望|入社予定|入社|勤務開始', '可能|希望|予定|時期|年月日|年月|年|月|日|内定|場合|就業'],
};

/**
 * どの項目の見出しにも付いてよい言葉：本人を指す言葉・いつ・連絡の目的・書き方の指定・お願いの言い回し。
 * ひらがなは助詞・活用として読み飛ばすので、漢字・カタカナ・英字の言葉だけを書く。
 */
const COMMON = [
  // 本人
  '応募者|申込者|本人|自身|自分|貴殿|私|個人|学生|お持ち|持',
  // いつ・どの状態
  '現時点|現在|只今|今|最新|直近|最近|普段|通常|日頃|日常|日中|昼間|平日|当日|過去|以内',
  '所属|在籍中?|在学中?|在校|通学中|通|卒業した|出身|最終',
  // 連絡の目的
  '連絡先|連絡用|連絡|選考中|選考結果|選考|合否|結果|通知先|通知|案内|受信|受取|受け取|受付|取|使用|使|利用|主|最|可能|説明会(?=当日|の案内)|可',
  // 見出しの飾り
  '基本情報|個人情報|情報|プロフィール|入力欄|記入欄|項目|欄|以下|下記|設問|関して',
  // 書き方
  '必須|任意|入力例|記入例|例|全角|半角|英数字|英数|数字|数値|文字|西暦|和暦|桁|形式|ハイフン|スペース|空白|間|なし|無し|不要|不可|正式名称|正式|名称|漢字|カタカナ|ひらがな|日本語表記|日本語|表記|確認用|確認|再度|用',
  // お願い
  'ご入力|入力|入れ|記入|記載|選択|選|回答|答|教|登録|提出|願|致|下さい|有無|場合|方|等|名|お書き|書',
  'please|enter|select|input|your|required|optional|current|confirm|the|of|in|e\\.g',
].join('|');

/** ひらがなだけで別のものを指す言葉（読み飛ばすと見えなくなる） */
const HIRAGANA_CONTENT = /みたい|してほしい|ほしいもの|おすすめ|あだ名|いとこ|ふるさと|ペット/;

const FAMILY_OF: [RegExp, Family[]][] = [
  [/^(emergencyName)/, ['name']],
  [/^(emergencyPhone|kiseiPhone|phone|landline)/, ['phone']],
  [/^emergencyRelation/, ['relation']],
  [/^(fullName|lastName|firstName)/, ['name']],
  [/^(birth|age$)/, ['birth']],
  [/^gender/, ['gender']],
  [/^nationality/, ['nationality']],
  [/^photo/, ['photo']],
  [/^email/, ['email']],
  [/^nearest/, ['station']],
  [/^schoolPrefecture/, ['school', 'place']],
  [/^highSchool/, ['highSchool']],
  [/^(postalCode|prefecture|city|addressLine|building|fullAddress|kisei)/, ['place']],
  [/^schoolType/, ['schoolType']],
  [/^degree/, ['schoolType', 'status']],
  [/^bunri/, ['bunri']],
  [/^(school|faculty|department|fieldCategory)/, ['school']],
  [/^campus/, ['school', 'station']],
  [/^grade/, ['school', 'term']],
  [/^graduationStatus/, ['status']],
  [/^(admission|graduation)/, ['term']],
  [/^(lab|advisor)/, ['lab']],
  [/^researchTheme/, ['theme', 'lab']],
  [/^educationHistory/, ['history']],
  [/^driverLicense/, ['license']],
  [/^(toeic|toefl|eiken)/, ['english']],
  [/^otherLanguage/, ['language']],
  [/^qualifications/, ['qualification']],
  [/^pcSkills/, ['pc']],
  [/^club/, ['club']],
  [/^studyAbroad/, ['abroad']],
  [/^partTime/, ['work']],
  [/^(hobbies|specialSkills)/, ['hobby']],
  [/^(portfolio|github)/, ['url']],
  [/^desiredLocation/, ['location']],
  [/^desiredJob/, ['job']],
  [/^personalRequest/, ['request']],
  [/^discoverySource/, ['discovery']],
  [/^(currentCompany|currentJobType|employmentType|workHistory)/, ['career']],
  [/Salary$/, ['salary']],
  [/^availableDate/, ['joining']],
];

interface Words {
  /** 項目の言葉・項目にだけ付く言葉・どの欄にも付く言葉（長い言葉から） */
  all: RegExp;
  item: RegExp;
}

/** かっこの外の | で分ける */
function alternatives(source: string): string[] {
  const out: string[] = [];
  let depth = 0;
  let from = 0;
  for (let i = 0; i < source.length; i++) {
    if (source[i] === '\\') i++;
    else if (source[i] === '(') depth++;
    else if (source[i] === ')') depth--;
    else if (source[i] === '|' && !depth) {
      out.push(source.slice(from, i));
      from = i + 1;
    }
  }
  out.push(source.slice(from));
  return out.filter(Boolean);
}

const cache = new Map<FieldKey, Words | null>();

function wordsFor(key: FieldKey): Words | null {
  if (cache.has(key)) return cache.get(key)!;
  const families = FAMILY_OF.find(([re]) => re.test(key))?.[1];
  let words: Words | null = null;
  if (families) {
    const item = families.map((f) => ITEMS[f][0]).join('|');
    const sources = [item, ...families.map((f) => ITEMS[f][1] ?? ''), COMMON].flatMap(alternatives);
    words = { all: new RegExp(sources.sort((a, b) => b.length - a.length).join('|'), 'g'), item: new RegExp(`^(?:${item})$`) };
  }
  cache.set(key, words);
  return words;
}

const ITEM_MARK = '\u0001';
/** 中身の言葉（漢字・カタカナ・英字 2 文字以上） */
const CONTENT = /[\p{Script=Han}\p{Script=Katakana}]|[a-z]{2,}/gu;

/** 見出しの本文：かっこの中・※ の後ろ・記入例・選択肢の羅列を除く */
function mainText(raw: string, options: string[]): string {
  let t = stripTargets(norm(raw)).replace(/^[\s※*◆■●▲▼◇□○・→>]+/, '');
  const shown = options.map(norm).filter((o) => o && t.includes(o));
  // 「性別 男性 女性」のように選択肢が並んで読めている・地区ごとに分けたラジオの「北海道」だけが読めているとき
  if (shown.length >= 2 || shown.includes(t)) for (const o of shown.sort((a, b) => b.length - a.length)) t = t.split(o).join(' ');
  const outside = t.replace(/\([^)]*\)|【[^】]*】|\[[^\]]*\]/g, ' ').trim();
  // 「(名)」のように全部がかっこの中なら、その中身を見る
  t = /[\p{L}]/u.test(outside) ? outside : t;
  t = t.replace(/※.*$/, '').replace(/(?<=.)(記入例|入力例|例 ?:|例えば|<記入例>).*$/, '');
  return t.trim();
}

interface Reading {
  /** 項目の言葉がある */
  item: boolean;
  /** 説明できない言葉がある */
  unknown: boolean;
  /** 最後の中身の言葉が項目の言葉 */
  endsWithItem: boolean;
}

function readSentence(sentence: string, words: Words): Reading {
  const masked = sentence.replace(words.all, (word) => (words.item.test(word) ? ITEM_MARK : ' '));
  let lastUnknown = -1;
  for (const m of masked.matchAll(CONTENT)) lastUnknown = m.index;
  const hiragana = HIRAGANA_CONTENT.test(sentence);
  const lastItem = masked.lastIndexOf(ITEM_MARK);
  return { item: lastItem >= 0, unknown: lastUnknown >= 0 || hiragana, endsWithItem: lastItem >= 0 && lastItem > lastUnknown };
}

/** 答える人を決めるだけの文（「〇〇の方にお伺いします」「〇〇の方のみご回答ください」） */
const WHO_ANSWERS = /(方|者|人|学生|皆様|皆さま)(に|へ)(お|ご)?(伺|うかが|聞|尋ね|質問)|(方|者|学生)(のみ|だけ)(が|は)?(ご|お)?(回答|答え|記入|入力)(ください|下さい|してください|願います)?\s*$/;

/** 文が続く見出しは、項目の言葉が出てくる最初の文で読む */
function read(raw: string, words: Words, options: string[]): Reading {
  const sentences = mainText(raw, options)
    .split(/[。?!]/)
    .filter((s) => s.trim());
  // 「大学院に在籍されている方にお伺いします」は答える人の条件で、聞いているものではない（条件は engine.ts の applyConditions が見る）
  const asked = sentences.filter((s) => !WHO_ANSWERS.test(s));
  const readings = (asked.length ? asked : sentences).map((s) => readSentence(s, words));
  return readings.find((r) => r.item) ?? readings[0] ?? { item: false, unknown: false, endsWithItem: false };
}

/**
 * 欄の見出しが key の項目そのものを聞いているか。
 * byMarkup：name・id・autocomplete から項目が分かった欄
 */
export function asksFor(d: FieldDescriptor, key: FieldKey, byMarkup = false): Asks {
  // 「現住所と同じ」のチェックは文で書かれるので、rules.ts の言い回しの判定に任せる
  if (key === 'kiseiSameCheck') return 'yes';
  const words = wordsFor(key);
  if (!words) return 'yes';

  // 欄に近い順。ラジオ・チェックボックスの label は選択肢の文字
  const choice = d.kind === 'radio' || d.kind === 'checkbox';
  const own = (choice ? [d.context] : [d.label, d.context]).filter((s) => s.trim());
  const beside = [d.prefix, d.lead, d.placeholder].filter((s) => s.trim());

  let qualified = false;
  for (const [i, text] of own.entries()) {
    const r = read(text, words, d.options);
    if (r.item) {
      if (r.unknown) {
        // ほかの欄の見出しまで含んだ長い箱の文字は、すぐ手前の文字（「性別」）を見出しにする
        const boxText = text === d.context && text.length > 30 && d.prefix.trim() && d.prefix.trim().length <= 12 && text.includes(d.prefix.trim());
        if (boxText) {
          const near = read(d.prefix, words, d.options);
          if (near.item && !near.unknown) return 'yes';
        }
        return r.endsWithItem ? 'maybe' : 'no';
      }
      // 「集合場所｜住所」のように、外側の短い見出しが別のものを指している
      qualified = !!d.contextIsHeader && own.slice(i + 1).some((outer) => {
        const o = read(outer, words, d.options);
        return !o.item && o.unknown && mainText(outer, d.options).length <= 20;
      });
      return qualified ? 'maybe' : 'yes';
    }
    if (r.unknown) {
      // 周りの箱から拾っただけの文字（会社名・ページの題）は、欄のすぐそばの見出し・name・autocomplete があれば見出しとみなさない
      if (text === d.context && text !== d.label && !d.contextIsHeader) {
        const nearItem = beside.some((b) => {
          const near = read(b, words, d.options);
          return near.item && !near.unknown;
        });
        if (nearItem || byMarkup) return 'yes';
      }
      // 行見出しが知らない言葉でも、欄のすぐ手前の見出しが項目そのもの（「連絡｜電話番号：［　］」）なら Sophon に確かめる
      return beside.some((b) => {
        const near = read(b, words, d.options);
        return near.item && !near.unknown;
      })
        ? 'maybe'
        : 'no';
    }
  }

  // 見出しのセルが空か、単位・書き方だけ。欄のすぐ手前の文字で読む
  for (const text of beside) {
    const r = read(text, words, d.options);
    if (r.item) return !r.unknown ? 'yes' : r.endsWithItem ? 'maybe' : 'no';
    // placeholder の入力例（「山田」「例：東京都」）は見出しではない
    if (r.unknown && text !== d.placeholder && !byMarkup) return 'no';
  }
  // 区切りの帯しか手がかりのない文字の欄。帯が「性別・健康状態」のように別のものも含むなら、どちらの欄か分からない（i-webs）
  if (d.kind !== 'select' && d.kind !== 'radio' && d.section.trim()) {
    const band = read(d.section, words, d.options);
    if (band.item && band.unknown) return 'no';
  }
  // 見出しの文字がない欄（name 属性・autocomplete・選択肢・区切りの見出しだけが手がかり）
  return 'yes';
}

/**
 * 欄のどこかに key の項目を指す手がかり（見出し・手前の文字・帯・name・autocomplete・選択肢）がある。
 * 何もない欄への Sophon の答えは、前後の欄からの推測でしかないので使わない。
 */
export function hasEvidence(d: FieldDescriptor, key: FieldKey): boolean {
  const words = wordsFor(key);
  if (!words || d.options.length || (d.autocomplete && d.autocomplete !== 'off')) return true;
  // 入力欄の種類そのものが手がかり（type="email" など）
  if (d.kind === 'email' || d.kind === 'tel' || d.kind === 'date' || d.kind === 'month' || d.kind === 'file') return true;
  return [d.label, d.context, d.prefix, d.lead, d.placeholder, d.section, d.name, d.htmlId].some((s) => !!s.trim() && read(s, words, []).item);
}

/**
 * 似た項目の組。[項目, その項目を名指しする言葉]。
 * asksFor は TOEIC も TOEFL も「英語の点数」として通すので、どちらを聞いているかはここで見る。
 */
const RIVALS: [key: RegExp, word: RegExp][][] = [
  [[/^toeic/, /toeic/], [/^toefl/, /toefl/], [/^eiken/, /英検|英語検定|実用英語技能/]],
  [[/^toeicListening/, /リスニング|listening/], [/^toeicReading/, /リーディング|reading/], [/^toeic$/, /合計|総合|total/]],
  [[/^toeicDate/, /受験(年|日)|取得(年|日)|年月/], [/^(toeic|toefl|toeicListening|toeicReading)$/, /点数|得点|スコア|score/]],
  [
    [/NameKana$/, /フリガナ|フリカナ|ふりがな|よみがな|読み仮名|カナ|かな|kana/],
    [/NameRoman$/, /ローマ字|英字|アルファベット|roman/],
    [/^(fullName|lastName|firstName)$/, /漢字|kanji/],
  ],
  [[/^emergency/, /緊急|非常時|emergency/], [/^(phone|landline|fullName|lastName|firstName)/, /本人|自身/]],
  [[/^kisei/, /帰省|帰郷|休暇中|実家/], [/^(postalCode|prefecture|city|addressLine|building|fullAddress)/, /現住所/]],
  [[/^landline/, /自宅|固定/], [/^phone/, /携帯|スマ|mobile|cell/]],
  [[/^emailSub/, /予備|サブ|その他の?(メール|アドレス)/], [/^email(Confirm|Local|Domain)?$/, /メイン|主な/]],
  [
    [/postalCode/i, /郵便番号|〒|zip|postal/],
    [/prefecture/i, /都道府県|prefecture/],
    [/city/i, /市区|市町村|番地.*市|city/],
    [/addressLine/i, /番地|町名|町域|丁目/],
    [/building/i, /建物|マンション|アパート|部屋番号|building/],
    [/fullAddress/i, /住所.*(建物|マンション).*まで/],
  ],
  [[/admission/i, /入学|入卒|admission/], [/graduat/i, /卒業|修了|入卒|graduat/]],
  [[/^highSchool/, /高校|高等学校|高専|high ?school/], [/^(school$|schoolKana|faculty|department|admission|graduation)/, /大学|university/]],
  [
    [/^(schoolFacultyDepartment|faculty)$/, /学部|研究科|faculty/],
    [/^(schoolFacultyDepartment|department)$/, /学科|専攻|department|major/],
    [/^school/, /大学名|学校名|university/],
  ],
  [[/^lab$/, /研究室名|ゼミ名|ゼミ・研究室名/], [/^advisor/, /教員|教官|教授|先生/], [/^researchTheme/, /テーマ|研究内容|研究課題/]],
  [[/^(hobbies|hobbiesAndSkills)$/, /趣味|hobb/], [/^(specialSkills|hobbiesAndSkills)$/, /特技|special skill/]],
  [[/^clubRole/, /役職|役割/], [/^club$/, /団体名|サークル名|部活動名/]],
  [[/^github/, /github/], [/^portfolio/, /ポートフォリオ|portfolio/]],
  [[/^desiredSalary/, /希望/], [/^currentSalary/, /現在|現職|直近/]],
  [[/^currentCompany/, /会社名|企業名|勤務先/], [/^(currentJobType|desiredJob)/, /職種/], [/^employmentType/, /雇用形態/]],
];

/**
 * 見出しが似た別の項目を名指ししている（「TOEFL 点数」に対する toeic）。
 * 組のどれかが名指しされていて、key の言葉がなければ取り違え。
 */
export function namesRival(d: FieldDescriptor, key: FieldKey): boolean {
  // 「現住所と同じ」のチェックは見出しに「現住所」が入るのが当たり前
  if (key === 'kiseiSameCheck') return false;
  const choice = d.kind === 'radio' || d.kind === 'checkbox';
  const own = (choice ? [d.context] : [d.label, d.context]).join(' ').trim() || `${d.prefix} ${d.placeholder}`;
  const text = norm(own);
  return RIVALS.some((group) => {
    // key が入っていない組は関係ない（「生年月日」の「年月」を TOEIC の受験年月と見ない）
    if (!group.some(([k]) => k.test(key))) return false;
    const named = group.filter(([, word]) => word.test(text));
    return named.length > 0 && !named.some(([k]) => k.test(key));
  });
}
