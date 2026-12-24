// Guruh jadvali (erkin matn) -> dars kunlari. Har dars kuni bitta yangi dars ochiladi (36 dars = 12 hafta).
const DAYS = [
  /^(yak|вс|воск|sun)/, /^(du|пн|пон|mon)/, /^(se|вт|tue)/, /^(cho|ср|wed)/, /^(pay|чт|чет|thu)/, /^(ju(?!ft)|пт|пят|fri)/, /^(sha|сб|суб|sat)/,
];
const DEFAULT_DAYS = [1, 3, 5];

export function classDays(schedule) {
  const t = String(schedule || '').toLowerCase();
  if (/\btoq\b|нечет|нечёт|\bodd\b/.test(t)) return [1, 3, 5];
  if (/\bjuft\b|чет|чёт|\beven\b/.test(t) && !/четв/.test(t)) return [2, 4, 6];
  if (/har kuni|ежедневно|каждый день|every ?day|daily/.test(t)) return [1, 2, 3, 4, 5, 6];
  const found = new Set();
  t.split(/[^\p{L}]+/u).forEach((w) => { const i = DAYS.findIndex((re) => re.test(w)); if (w && i >= 0) found.add(i); });
  return found.size ? [...found].sort() : DEFAULT_DAYS;
}

/** Har bir darsning ochilish sanasi: 1-dars boshlangan kuni, qolganlari keyingi dars kunlarida */
export function lessonDates(start, schedule, count) {
  const days = classDays(schedule);
  const out = [];
  for (let t = Date.parse(start.slice(0, 10)); out.length < count; t += 86400000) {
    if (!out.length || days.includes(new Date(t).getUTCDay())) out.push(new Date(t).toISOString().slice(0, 10));
  }
  return out;
}
