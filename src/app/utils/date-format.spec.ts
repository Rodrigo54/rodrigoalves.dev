import { describe, expect, it } from 'vitest';

import { countFullMonths, formatElapsedTime, formatMonthYear, formatPostDate, formatPostedOn } from './date-format';

describe('countFullMonths', () => {
  it.each([
    ['2013-08-01', '2018-07-01', 59],
    ['2014-07-01', '2017-07-01', 36],
    ['2020-01-31', '2020-02-29', 0],
    ['2020-01-15', '2020-02-15', 1],
    ['2020-01-15', '2020-02-14', 0],
    ['2020-05-01', '2020-05-01', 0],
  ])('de %s a %s são %i meses', (start, end, months) => {
    expect(countFullMonths(new Date(start), new Date(end))).toBe(months);
  });
});

describe('formatElapsedTime', () => {
  it('junta anos e meses', () => {
    expect(formatElapsedTime(new Date('2013-08-01'), new Date('2018-07-01'))).toBe('4 anos e 11 meses');
  });

  it('omite a unidade zerada', () => {
    expect(formatElapsedTime(new Date('2014-07-01'), new Date('2017-07-01'))).toBe('3 anos');
    expect(formatElapsedTime(new Date('2020-01-01'), new Date('2020-04-01'))).toBe('3 meses');
  });
});

describe('formatMonthYear', () => {
  it('escreve o mês por extenso com inicial maiúscula, sem trocar o dia de datas sem hora', () => {
    expect(formatMonthYear(new Date('2014-07-01'), 'long')).toBe('Julho de 2014');
  });

  it('usa mês numérico no formato curto', () => {
    expect(formatMonthYear(new Date('2014-07-01'), 'short')).toBe('07/2014');
  });
});

describe('datas dos posts', () => {
  it('formata no horário de Brasília, mesmo perto da meia-noite UTC', () => {
    const lateNight = new Date('2023-05-06T23:30:00-03:00');
    expect(formatPostDate(lateNight)).toBe('6 de maio de 2023');
    expect(formatPostedOn(lateNight)).toBe('Postado no sábado, 6 de maio de 2023');
  });

  it('usa "na" nos dias da semana femininos', () => {
    expect(formatPostedOn(new Date('2023-05-10T12:00:00-03:00'))).toBe('Postado na quarta-feira, 10 de maio de 2023');
  });
});
