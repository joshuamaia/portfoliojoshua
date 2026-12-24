import { Lang } from '../../i18n/i18n';
import { CronSchedule } from './cron';

/** Explicação textual de uma expressão já validada, em português ou inglês */

const W = {
  pt: {
    days: ['domingo', 'segunda-feira', 'terça-feira', 'quarta-feira', 'quinta-feira', 'sexta-feira', 'sábado'],
    months: ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'],
    and: 'e',
    or: 'ou',
    everySecond: 'a cada segundo',
    everyNSeconds: (n: number) => `a cada ${n} segundos`,
    atSeconds: (l: string) => `no(s) segundo(s) ${l}`,
    everyMinute: 'a cada minuto',
    everyNMinutes: (n: number) => `a cada ${n} minutos`,
    atMinutes: (l: string) => `no(s) minuto(s) ${l}`,
    everyHour: 'de toda hora',
    everyNHours: (n: number) => `a cada ${n} horas`,
    atHours: (l: string) => `às ${l} h`,
    between: (a: string, b: string) => `de ${a} a ${b}`,
    at: (l: string) => `às ${l}`,
    everyDay: 'todos os dias',
    domList: (l: string) => `no(s) dia(s) ${l} do mês`,
    lastDay: 'no último dia do mês',
    lastDayMinus: (n: number) => `${n} dia(s) antes do último dia do mês`,
    nearestWeekday: (d: number) => `no dia útil mais próximo do dia ${d}`,
    lastWeekday: 'no último dia útil do mês',
    dowList: (l: string) => `às ${l}`,
    weekdays: 'de segunda a sexta-feira',
    weekend: 'aos sábados e domingos',
    lastDow: (d: string) => `na última ${d} do mês`,
    nthDow: (n: number, d: string) => `na ${n}ª ${d} do mês`,
    inMonths: (l: string) => `em ${l}`,
    everyNMonths: (n: number, start: string) => `a cada ${n} meses (a partir de ${start})`,
    inYears: (l: string) => `nos anos ${l}`,
  },
  en: {
    days: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
    months: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
    and: 'and',
    or: 'or',
    everySecond: 'every second',
    everyNSeconds: (n: number) => `every ${n} seconds`,
    atSeconds: (l: string) => `at second(s) ${l}`,
    everyMinute: 'every minute',
    everyNMinutes: (n: number) => `every ${n} minutes`,
    atMinutes: (l: string) => `at minute(s) ${l}`,
    everyHour: 'of every hour',
    everyNHours: (n: number) => `every ${n} hours`,
    atHours: (l: string) => `at ${l} h`,
    between: (a: string, b: string) => `from ${a} to ${b}`,
    at: (l: string) => `at ${l}`,
    everyDay: 'every day',
    domList: (l: string) => `on day(s) ${l} of the month`,
    lastDay: 'on the last day of the month',
    lastDayMinus: (n: number) => `${n} day(s) before the last day of the month`,
    nearestWeekday: (d: number) => `on the weekday nearest day ${d}`,
    lastWeekday: 'on the last weekday of the month',
    dowList: (l: string) => `on ${l}`,
    weekdays: 'Monday through Friday',
    weekend: 'on Saturdays and Sundays',
    lastDow: (d: string) => `on the last ${d} of the month`,
    nthDow: (n: number, d: string) => `on the ${ordinal(n)} ${d} of the month`,
    inMonths: (l: string) => `in ${l}`,
    everyNMonths: (n: number, start: string) => `every ${n} months (starting in ${start})`,
    inYears: (l: string) => `in ${l}`,
  },
};

function ordinal(n: number): string {
  return n === 1 ? '1st' : n === 2 ? '2nd' : n === 3 ? '3rd' : `${n}th`;
}

function joinList(items: string[], and: string): string {
  if (items.length <= 1) return items.join('');
  return `${items.slice(0, -1).join(', ')} ${and} ${items[items.length - 1]}`;
}

/** Passo constante desde o mínimo (ex.: 0,15,30,45 → 15) */
function stepOf(values: number[], min: number, max: number): number | null {
  if (values.length < 2 || values[0] !== min) return null;
  const step = values[1] - values[0];
  for (let i = 1; i < values.length; i++) if (values[i] - values[i - 1] !== step) return null;
  return values[values.length - 1] + step > max ? step : null;
}

function contiguous(values: number[]): boolean {
  return values.length > 2 && values.every((v, i) => i === 0 || v === values[i - 1] + 1);
}

const pad = (n: number) => String(n).padStart(2, '0');

export function explainCron(s: CronSchedule, lang: Lang): string {
  const w = lang === 'en' ? W.en : W.pt;
  const parts: string[] = [];
  const hasSeconds = s.dialect !== 'unix';

  // Horário
  const allMin = s.minutes.length === 60;
  const allHour = s.hours.length === 24;
  const minStep = stepOf(s.minutes, 0, 59);
  const hourStep = stepOf(s.hours, 0, 23);
  let secText = '';
  if (hasSeconds && !(s.seconds.length === 1 && s.seconds[0] === 0)) {
    const st = stepOf(s.seconds, 0, 59);
    secText = s.seconds.length === 60 ? w.everySecond : st ? w.everyNSeconds(st) : w.atSeconds(joinList(s.seconds.map(String), w.and));
  }
  let timeText: string;
  if (allMin && allHour) timeText = secText || w.everyMinute;
  else if (allHour && minStep) timeText = [secText, w.everyNMinutes(minStep)].filter(Boolean).join(', ');
  else if (allHour) timeText = [secText, w.atMinutes(joinList(s.minutes.map(String), w.and)), w.everyHour].filter(Boolean).join(' ');
  else if (s.minutes.length * s.hours.length <= 6 && !secText) timeText = w.at(joinList(s.hours.flatMap((h) => s.minutes.map((m) => `${pad(h)}:${pad(m)}`)), w.and));
  else {
    const minPart = allMin ? w.everyMinute : minStep ? w.everyNMinutes(minStep) : w.atMinutes(joinList(s.minutes.map(String), w.and));
    const hourPart = hourStep ? w.everyNHours(hourStep) : contiguous(s.hours) ? w.between(`${pad(s.hours[0])}:00`, `${pad(s.hours[s.hours.length - 1])}:59`) : w.atHours(joinList(s.hours.map(pad), w.and));
    timeText = [secText, minPart, hourPart].filter(Boolean).join(', ');
  }
  parts.push(timeText);

  // Dias
  const domAll = s.dom.size === 31 && !s.domSpecial.length;
  const dowAll = s.dow.size === 7 && !s.dowSpecial.length;
  const domTexts: string[] = [];
  if (!domAll && (s.dialect !== 'quartz' || !s.useDow)) {
    const days = [...s.dom].sort((a, b) => a - b);
    if (days.length) domTexts.push(w.domList(contiguous(days) ? `${days[0]}–${days[days.length - 1]}` : joinList(days.map(String), w.and)));
    for (const sp of s.domSpecial) {
      if (sp.kind === 'last') domTexts.push(sp.offset ? w.lastDayMinus(sp.offset) : w.lastDay);
      else if (sp.kind === 'weekday') domTexts.push(w.nearestWeekday(sp.day));
      else domTexts.push(w.lastWeekday);
    }
  }
  const dowTexts: string[] = [];
  if (!dowAll && (s.dialect !== 'quartz' || s.useDow)) {
    const days = [...s.dow].sort((a, b) => a - b);
    const key = days.join(',');
    if (key === '1,2,3,4,5') dowTexts.push(w.weekdays);
    else if (key === '0,6') dowTexts.push(w.weekend);
    else if (days.length) dowTexts.push(w.dowList(joinList(days.map((d) => w.days[d]), w.and)));
    for (const sp of s.dowSpecial) dowTexts.push(sp.kind === 'last' ? w.lastDow(w.days[sp.day]) : w.nthDow(sp.n, w.days[sp.day]));
  }
  if (!domTexts.length && !dowTexts.length) parts.push(w.everyDay);
  else if (domTexts.length && dowTexts.length) parts.push(`${joinList(domTexts, w.or)} ${s.dayOr ? w.or : w.and} ${joinList(dowTexts, w.or)}`);
  else parts.push(joinList([...domTexts, ...dowTexts], w.or));

  // Meses
  if (s.months.size < 12) {
    const months = [...s.months].sort((a, b) => a - b);
    const step = months.length > 1 ? months[1] - months[0] : 0;
    const regular = months.length > 1 && months.every((m, i) => i === 0 || m - months[i - 1] === step) && months[months.length - 1] + step > 12 && months[0] <= step;
    parts.push(regular && step > 1 ? w.everyNMonths(step, w.months[months[0] - 1]) : w.inMonths(joinList(months.map((m) => w.months[m - 1]), w.and)));
  }
  if (s.years) {
    const ys = [...s.years].sort((a, b) => a - b);
    parts.push(w.inYears(contiguous(ys) ? `${ys[0]}–${ys[ys.length - 1]}` : joinList(ys.map(String), w.and)));
  }
  const text = parts.join(', ');
  return text.charAt(0).toUpperCase() + text.slice(1) + '.';
}
