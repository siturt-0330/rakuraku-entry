import type { Case } from '../cases';
import { CASES as NOVEL } from './novel';

/**
 * 似た項目どうしの取り違え（2026-11、i-webs の「TOEFL 点数」に TOEIC の点）。
 * 確信度の設定が高いとルールで分かった欄も Sophon に聞くので、Sophon が隣の項目を答えた場合をまねる。
 */
const profile = NOVEL[0]!.profile;
const swap = (head: string, ai: string, value: string, more: Case['profile'] = {}): Case => ({
  name: `CF ${head}：Sophon が ${ai} と答えても取り違えない`,
  html: `<form><table><tr><th colspan="2">登録情報</th></tr><tr><th>${head}</th><td><input type="text" name="v"></td></tr></table></form>`,
  profile: { ...profile, ...more },
  threshold: 0.95,
  ai,
  expect: { '[name=v]': value },
});

export const CASES: Case[] = [
  swap('TOEFL　点数', 'toeic', '90'),
  swap('TOEFL　点数（未受験）', 'toeic', '', { toefl: '' }),
  swap('TOEIC　点数', 'toefl', '800'),
  swap('英検', 'toeic', '2級'),
  swap('TOEIC リスニング', 'toeicReading', '420'),
  swap('TOEIC 点数', 'toeicDate', '800'),
  swap('氏名（フリガナ）', 'fullName', 'ヤマダ　タロウ'),
  swap('緊急連絡先電話番号', 'phone', '090-0000-1111'),
  swap('自宅電話番号', 'phone', '03-1234-5678'),
  swap('予備のメールアドレス', 'email', 'sub@example.com'),
  swap('郵便番号', 'fullAddress', '150-0041'),
  swap('市区町村', 'building', '渋谷区'),
  swap('入学年月', 'graduation', '2022年4月'),
  swap('高校名', 'school', 'サンプル高等学校'),
  swap('学部名', 'department', '経済学部'),
  swap('指導教員名', 'lab', '佐藤一郎'),
  swap('特技', 'hobbies', '将棋'),
  swap('希望年収', 'currentSalary', '450'),
  swap('現在の職種', 'currentCompany', '事務'),
  // 正しい答えは止めない
  swap('TOEFL　点数', 'toefl', '90'),
  swap('氏名（フリガナ）', 'fullNameKana', 'ヤマダ　タロウ'),
  swap('郵便番号', 'postalCode', '150-0041'),
];
