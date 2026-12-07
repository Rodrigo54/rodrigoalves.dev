/** Formatação de datas e períodos do site, só com Intl (sem bibliotecas de data). */
const LOCALE = 'pt-BR';
/** Os posts são escritos no horário de Brasília (as datas do front matter têm -03:00). */
const POST_TIME_ZONE = 'America/Sao_Paulo';
/** Datas sem hora (YYYY-MM-DD) viram meia-noite UTC; formatá-las em UTC mantém o dia escrito. */
const DATE_ONLY_TIME_ZONE = 'UTC';
const MONTHS_PER_YEAR = 12;
/** Dias da semana que pedem "no" ("no sábado"); os demais, femininos, pedem "na". */
const MASCULINE_WEEKDAYS = ['sábado', 'domingo'];

const postWeekday = new Intl.DateTimeFormat(LOCALE, { weekday: 'long', timeZone: POST_TIME_ZONE });
const postWeekdayDate = new Intl.DateTimeFormat(LOCALE, {
  weekday: 'long',
  day: 'numeric',
  month: 'long',
  year: 'numeric',
  timeZone: POST_TIME_ZONE,
});
const postDate = new Intl.DateTimeFormat(LOCALE, { dateStyle: 'long', timeZone: POST_TIME_ZONE });
const monthYear = {
  long: new Intl.DateTimeFormat(LOCALE, { month: 'long', year: 'numeric', timeZone: DATE_ONLY_TIME_ZONE }),
  short: new Intl.DateTimeFormat(LOCALE, { month: '2-digit', year: 'numeric', timeZone: DATE_ONLY_TIME_ZONE }),
};
const elapsedTime = new Intl.DurationFormat(LOCALE, { style: 'long' });

const capitalizeFirstLetter = (text: string) => text.charAt(0).toLocaleUpperCase(LOCALE) + text.slice(1);

/** "7 de maio de 2023" */
export function formatPostDate(date: Date) {
  return postDate.format(date);
}

/** "Postado no domingo, 7 de maio de 2023" */
export function formatPostedOn(date: Date) {
  const preposition = MASCULINE_WEEKDAYS.includes(postWeekday.format(date)) ? 'no' : 'na';
  return `Postado ${preposition} ${postWeekdayDate.format(date)}`;
}

/** "Maio de 2023" (long) ou "05/2023" (short), para datas sem hora. */
export function formatMonthYear(date: Date, style: keyof typeof monthYear) {
  return capitalizeFirstLetter(monthYear[style].format(date));
}

/** Meses completos entre duas datas, contados no calendário UTC (o dia do mês só conta se não chegou). */
export function countFullMonths(start: Date, end: Date) {
  const months =
    (end.getUTCFullYear() - start.getUTCFullYear()) * MONTHS_PER_YEAR + end.getUTCMonth() - start.getUTCMonth();
  return end.getUTCDate() < start.getUTCDate() ? months - 1 : months;
}

/** "4 anos e 11 meses" */
export function formatElapsedTime(start: Date, end: Date) {
  const months = countFullMonths(start, end);
  return elapsedTime.format({ years: Math.floor(months / MONTHS_PER_YEAR), months: months % MONTHS_PER_YEAR });
}
