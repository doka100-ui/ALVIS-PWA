import assert from "node:assert/strict";
import test from "node:test";
import { calculateAlvisAge, parseAlvisJapaneseBirthDate } from "../assets/alvis-age-calculator.mjs";

const reference = new Date("2026-12-05T12:00:00+09:00");

test("昭和19年4月は2026年12月5日時点で82歳", () => {
  const result = calculateAlvisAge("s19.4", reference);
  assert.equal(result.age, 82);
  assert.equal(result.year, 1944);
  assert.match(result.reply, /満82歳/);
  assert.match(result.reply, /2026−1944−0＝82/);
});

test("昭和23年12月9日は誕生日前なので77歳", () => {
  const result = calculateAlvisAge("s23.12.9", reference);
  assert.equal(result.age, 77);
  assert.equal(result.birthdayPassed, false);
});

test("平成7年1月は31歳", () => {
  assert.equal(calculateAlvisAge("h7.1", reference).age, 31);
});

test("令和元年5月1日は7歳", () => {
  assert.equal(calculateAlvisAge("r1.5.1", reference).age, 7);
});

test("当月で日が不明なら日付を確認し、年齢を断定しない", () => {
  const result = calculateAlvisAge("s23.12", reference);
  assert.equal(result.status, "need-day");
  assert.equal(result.age, undefined);
  assert.match(result.reply, /日にちも教えて/);
});

test("元号の開始日前後を検証する", () => {
  assert.equal(calculateAlvisAge("s1.1.1", reference).status, "invalid");
  assert.equal(calculateAlvisAge("h1.1.7", reference).status, "invalid");
  assert.equal(calculateAlvisAge("r1.4.30", reference).status, "invalid");
  assert.equal(calculateAlvisAge("r1.5.1", reference).status, "ok");
  assert.equal(calculateAlvisAge("h1.1", reference).status, "ok", "a month overlapping the Heisei start is valid without a day");
  assert.equal(calculateAlvisAge("s1.12.25", reference).status, "ok", "a month overlapping the Showa start is valid without a day");
});

test("存在しない日付と月を拒否する", () => {
  assert.equal(calculateAlvisAge("h7.2.30", reference).status, "invalid");
  assert.equal(calculateAlvisAge("s19.13", reference).status, "invalid");
});

test("誕生日当日は年齢に加算する", () => {
  const result = calculateAlvisAge("s19.12.5", reference);
  assert.equal(result.age, 82);
  assert.equal(result.birthdayPassed, true);
});

test("関係ない文章は計算対象にしない", () => {
  assert.equal(parseAlvisJapaneseBirthDate("今日はいい天気").handled, false);
});

test("leap-day birthdays are validated and calculated", () => {
  assert.equal(calculateAlvisAge("h12.2.29", reference).status, "ok");
  assert.equal(calculateAlvisAge("h11.2.29", reference).status, "invalid");
});
