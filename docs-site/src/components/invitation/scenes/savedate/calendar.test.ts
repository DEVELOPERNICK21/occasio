import { cellOf, daysIn, heartPath, monthGrid, townOf } from './calendar';

describe('the calendar page', () => {
  it('lays out the month Sunday first, with the wedding day in it', () => {
    const grid = monthGrid('2026-12-27')!;
    expect(grid.monthName).toBe('December');
    expect(grid.year).toBe(2026);
    expect(grid.day).toBe(27);
    // 1 December 2026 is a Tuesday: two empty cells, then the 1st.
    expect(grid.weeks[0]).toEqual([null, null, 1, 2, 3, 4, 5]);
    expect(grid.weeks.every((week) => week.length === 7)).toBe(true);
    expect(grid.weeks.flat().filter(Boolean)).toHaveLength(31);
    // 27 December 2026 is a Sunday: the first column.
    expect(cellOf(grid, 27)).toEqual({ row: 4, col: 0 });
  });

  it('knows short months and leap years', () => {
    expect(daysIn(monthGrid('2027-02-14')!)).toBe(28);
    expect(daysIn(monthGrid('2028-02-14')!)).toBe(29);
  });

  it('refuses anything that is not a real day', () => {
    expect(monthGrid('2027-02-30')).toBeNull();
    expect(monthGrid('soon')).toBeNull();
  });
});

describe('the heart', () => {
  it('visits other days first and settles on the wedding day', () => {
    const path = heartPath(27, 31);
    expect(path).toHaveLength(7);
    expect(path.at(-1)).toBe(27);
    expect(path.slice(0, -1)).not.toContain(27);
    for (let i = 1; i < path.length; i += 1) expect(path[i]).not.toBe(path[i - 1]);
    expect(path.every((d) => d >= 1 && d <= 31)).toBe(true);
  });

  it('takes the same path for the same date, so the page never jumps when it loads', () => {
    expect(heartPath(11, 31)).toEqual(heartPath(11, 31));
    expect(heartPath(11, 31)).not.toEqual(heartPath(12, 31));
  });
});

describe('the town under the date', () => {
  it('takes the town from the end of an address', () => {
    expect(townOf({ venueName: 'The Grand Courtyard', venueAddress: 'Dhayari, Pune, Maharashtra' })).toBe('Pune');
    expect(townOf({ venueName: 'The Grand Courtyard', venueAddress: 'Jaipur' })).toBe('Jaipur');
  });

  it('uses the town the app sends as the venue when there is no address', () => {
    expect(townOf({ venueName: ' Jaipur ', venueAddress: '' })).toBe('Jaipur');
  });
});
