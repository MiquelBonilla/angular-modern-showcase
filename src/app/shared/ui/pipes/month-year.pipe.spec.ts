import { MonthYearPipe } from './month-year.pipe';

describe('MonthYearPipe', () => {
  let pipe: MonthYearPipe;

  beforeEach(() => {
    pipe = new MonthYearPipe();
  });

  it('returns empty string for null', () => {
    expect(pipe.transform(null)).toBe('');
  });

  it('returns empty string for undefined', () => {
    expect(pipe.transform(undefined)).toBe('');
  });

  it('returns empty string for empty string', () => {
    expect(pipe.transform('')).toBe('');
  });

  it('formats ISO date to uppercase month and year without comma', () => {
    expect(pipe.transform('2024-03-15')).toBe('MAR 2024');
  });

  it('formats January correctly', () => {
    expect(pipe.transform('2023-01-01')).toBe('JAN 2023');
  });

  it('formats December correctly', () => {
    expect(pipe.transform('2022-12-31')).toBe('DEC 2022');
  });
});
