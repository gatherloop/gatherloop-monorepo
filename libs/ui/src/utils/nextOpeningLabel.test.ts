import { getNextOpeningLabel } from './nextOpeningLabel';

describe('getNextOpeningLabel', () => {
  it.each([
    ['2027-01-01', 'hari ini pukul 10:00'],
    ['2027-01-02', 'besok pukul 10:00'],
    ['2027-01-04', 'Senin, 4 Januari pukul 10:00'],
    ['2027-08-17', 'Selasa, 17 Agustus pukul 10:00'],
  ])('describes an opening on %s', (date, expected) => {
    expect(
      getNextOpeningLabel({
        currentDate: '2027-01-01',
        nextOpening: { date, time: '10:00' },
      })
    ).toBe(expected);
  });

  it('recognises tomorrow across a year end', () => {
    expect(
      getNextOpeningLabel({
        currentDate: '2026-12-31',
        nextOpening: { date: '2027-01-01', time: '08:00' },
      })
    ).toBe('besok pukul 08:00');
  });

  it('is null when no opening is known', () => {
    expect(
      getNextOpeningLabel({ currentDate: '2027-01-01', nextOpening: null })
    ).toBeNull();
  });
});
