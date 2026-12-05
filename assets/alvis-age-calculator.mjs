const ERA_DEFINITIONS = Object.freeze({
  s: { name: "昭和", offset: 1925, start: [1926, 12, 25], end: [1989, 1, 7] },
  h: { name: "平成", offset: 1988, start: [1989, 1, 8], end: [2019, 4, 30] },
  r: { name: "令和", offset: 2018, start: [2019, 5, 1], end: null }
});

function compareDateParts(a, b) {
  for (let i = 0; i < 3; i += 1) {
    if (a[i] !== b[i]) return a[i] - b[i];
  }
  return 0;
}

function getJapanDateParts(now) {
  const date = now instanceof Date ? now : new Date(now);
  if (Number.isNaN(date.getTime())) throw new TypeError("基準日が正しくありません。");
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: "Asia/Tokyo", year: "numeric", month: "numeric", day: "numeric"
  }).formatToParts(date);
  const values = Object.fromEntries(parts.map(part => [part.type, Number(part.value)]));
  return [values.year, values.month, values.day];
}

function parseAlvisJapaneseBirthDate(input) {
  const text = String(input ?? "").trim();
  const match = text.match(/^([shr])\s*(\d{1,2})\s*[./年-]\s*(\d{1,2})(?:\s*[./月-]\s*(\d{1,2})\s*日?)?\s*(?:は?何歳(?:ですか)?[?？。！!]*)?$/i);
  if (!match) return { handled: false };
  const eraKey = match[1].toLowerCase();
  const eraYear = Number(match[2]);
  const month = Number(match[3]);
  const day = match[4] === undefined ? null : Number(match[4]);
  const era = ERA_DEFINITIONS[eraKey];
  const year = era.offset + eraYear;
  const label = era.name + eraYear + "年" + month + "月" + (day === null ? "" : day + "日");
  if (eraYear < 1 || month < 1 || month > 12 || (day !== null && (day < 1 || day > 31))) {
    return { handled: true, status: "invalid", reply: "元号・年・月・日を確認してください。" };
  }
  const maxDay = new Date(Date.UTC(year, month, 0)).getUTCDate();
  if (day !== null && day > maxDay) {
    return { handled: true, status: "invalid", reply: "その日付は存在しません。月と日を確認してください。" };
  }
  const monthStart = [year, month, 1];
  const monthEnd = [year, month, maxDay];
  const birthParts = day === null ? null : [year, month, day];
  const outsideEra = birthParts
    ? compareDateParts(birthParts, era.start) < 0 || (era.end && compareDateParts(birthParts, era.end) > 0)
    : compareDateParts(monthEnd, era.start) < 0 || (era.end && compareDateParts(monthStart, era.end) > 0);
  if (outsideEra) {
    return { handled: true, status: "invalid", reply: "その年月日は指定した元号の期間外です。元号と生年月日を確認してください。" };
  }
  return { handled: true, status: "ok", era: era.name, eraYear, year, month, day, label };
}

export function calculateAlvisAge(input, now = new Date()) {
  const parsed = parseAlvisJapaneseBirthDate(input);
  if (!parsed.handled) return { handled: false };
  if (parsed.status !== "ok") return parsed;
  const [currentYear, currentMonth, currentDay] = getJapanDateParts(now);
  if (parsed.year > currentYear) {
    return { handled: true, status: "invalid", reply: "未来の日付は生年月日として計算できません。年月日を確認してください。" };
  }
  if (parsed.day === null && parsed.month === currentMonth) {
    return {
      handled: true, status: "need-day", year: parsed.year, month: parsed.month,
      reply: parsed.label + "生まれですね。今月は誕生日の前後で年齢が変わるため、誕生日の日にちも教えてください。"
    };
  }
  const birthdayPassed = parsed.month < currentMonth ||
    (parsed.month === currentMonth && parsed.day !== null && parsed.day <= currentDay);
  const age = currentYear - parsed.year - (birthdayPassed ? 0 : 1);
  const dateLabel = currentYear + "年" + currentMonth + "月" + currentDay + "日時点";
  const birthdayNote = birthdayPassed ? "誕生日は過ぎています" : "今年の誕生日はまだです";
  const birthLabel = parsed.era + parsed.eraYear + "年" + parsed.month + "月" +
    (parsed.day === null ? "" : parsed.day + "日") + "（西暦" + parsed.year + "年" + parsed.month + "月" +
    (parsed.day === null ? "" : parsed.day + "日") + "）";
  const formula = currentYear + "−" + parsed.year + "−" + (birthdayPassed ? "0" : "1") + "＝" + age;
  return {
    handled: true, status: "ok", age, year: parsed.year, month: parsed.month, day: parsed.day,
    birthdayPassed, reply: birthLabel + "生まれ。 " + dateLabel + "で満" + age + "歳です（" + formula + "、" + birthdayNote + "）。"
  };
}

export { parseAlvisJapaneseBirthDate };
