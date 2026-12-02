import { calculateFine } from './fine-calculator';

describe('calculateFine', () => {
  const dueDate = new Date('2026-12-10T12:00:00.000Z');
  const ratePerDay = 0.5;

  it('returns 0 when the book is returned before the due date', () => {
    const returned = new Date('2026-12-08T09:00:00.000Z');
    expect(calculateFine(dueDate, returned, ratePerDay)).toBe(0);
  });

  it('returns 0 when the book is returned exactly on the due date', () => {
    expect(calculateFine(dueDate, new Date(dueDate), ratePerDay)).toBe(0);
  });

  it('charges for each full day a book is late', () => {
    const returned = new Date('2026-12-13T12:00:00.000Z'); // 3 days late
    expect(calculateFine(dueDate, returned, ratePerDay)).toBe(1.5);
  });

  it('counts a partly late day as a whole day', () => {
    const returned = new Date('2026-12-10T13:00:00.000Z'); // 1 hour late
    expect(calculateFine(dueDate, returned, ratePerDay)).toBe(0.5);
  });

  it('rounds the fine to 2 decimal places', () => {
    const returned = new Date('2026-12-13T12:00:00.000Z'); // 3 days late
    expect(calculateFine(dueDate, returned, 0.333)).toBe(1);
  });

  it('throws when the rate is negative', () => {
    expect(() => calculateFine(dueDate, new Date(dueDate), -1)).toThrow(
      RangeError,
    );
  });

  it('throws when a date is invalid', () => {
    expect(() =>
      calculateFine(new Date('not a date'), new Date(dueDate), ratePerDay),
    ).toThrow(RangeError);
  });
});