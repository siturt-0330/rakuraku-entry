import type { Case } from '../cases';
import { CASES as NOVEL } from './novel';

/**
 * 見出しが「何を聞いているか」の判定（lib/asks.ts）。
 * 単語が含まれていても、説明できない言葉（機種・集合場所・理由）が残る見出しには入れない。
 */
const profile = NOVEL[0]!.profile;
const text = '<input type="text" name="v">';
const pick = (...items: string[]) => `<select name="v"><option value="">--</option>${items.map((o) => `<option>${o}</option>`).join('')}</select>`;
const th = (head: string, body = text) => `<form><table><tr><th>${head}</th><td>${body}</td></tr></table></form>`;
const div = (head: string, body = text) => `<form><div class="item"><div class="title">${head}</div><div class="body">${body}</div></div></form>`;
const make = (name: string, html: string, value: string, ai?: string): Case => ({ name: `K ${name}`, html, profile, expect: { '[name=v]': value }, ...(ai ? { ai } : {}) });

export const CASES: Case[] = [
  // 別のものを聞いている
  make('ワンタイムパスワードにメールを入れない', th('ワンタイムパスワード（メールに記載）'), ''),
  make('乗り換えをした駅', th('乗り換えをした駅'), ''),
  make('集合場所の住所', th('集合場所の住所'), ''),
  make('憧れの人の名前', th('憧れの人の名前'), ''),
  make('交換留学の受け入れ大学', th('交換留学の受け入れ大学'), ''),
  make('他学部の科目名', th('履修中の他学部の科目名'), ''),
  make('有名人の性別', th('上司にしたい有名人の性別', pick('男性', '女性')), ''),
  make('行ってみたい都道府県', th('行ってみたい都道府県', pick('北海道', '宮城県', '東京都', '神奈川県', '愛知県', '京都府', '大阪府', '福岡県')), ''),
  make('携帯電話の機種', th('携帯電話の機種'), ''),
  make('携帯電話の機種（div の見出し）', div('携帯電話の機種'), ''),
  make('卒業式の予定日', th('卒業式の予定日'), ''),
  make('趣味に使う月の金額', th('趣味に使う月の金額'), ''),
  make('住所変更の理由', th('住所変更の理由'), ''),
  make('見出しが別物で、name だけが tel', th('集合場所の案内係', '<input type="text" name="v" id="tel">'), ''),
  make('外側の行見出しが別の場所', th('集合場所', `<label>住所 ${text}</label>`), ''),

  // Sophon の答えにも同じ判定を通す
  make('Sophon が電話番号と答えても、機種の欄には入れない', th('携帯電話の機種'), '', 'phone'),
  make('Sophon が住所と答えても、住所変更の理由には入れない', th('住所変更の理由'), '', 'fullAddress'),
  make('Sophon が氏名と答えても、項目の言葉のない欄には入れない', th('座右の銘'), '', 'fullName'),
  make('知らない言葉が前に付いた欄は、Sophon が同じ項目と答えたら入れる', th('内定証書を受領する住所'), '東京都渋谷区神南1-2-3　サンプルマンション101', 'fullAddress'),
  make('知らない言葉が前に付いた欄は、Sophon がなければ空', th('内定証書を受領する住所'), ''),

  // 入るべき欄
  make('書き方の指定つき', th('携帯電話番号（ハイフンなし）※必須'), '09012345678'),
  make('欄のそばの見出しを、ページの題より先に読む', `<p>サンプル商事 採用サイト</p><form><input type="text" name="v" placeholder="メールアドレス"></form>`, 'taro@example.com'),
  make('ページの題しかなくても autocomplete で入れる', `<p>サンプル商事 採用サイト</p><form><input type="text" name="v" autocomplete="email"></form>`, 'taro@example.com'),
];
