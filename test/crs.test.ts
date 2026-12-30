import { describe, expect, it } from 'vitest';
import { calculateCrs, type Abilities, type Profile } from '../src/index.js';

const clb = (level: number): Abilities => ({ speaking: level, listening: level, reading: level, writing: level });
const english = (level: number) => ({ language: 'english' as const, abilities: clb(level) });
const french = (level: number) => ({ language: 'french' as const, abilities: clb(level) });

/** Scores zero everywhere except age. */
const base: Profile = { age: 30, education: 'less_than_secondary', firstLanguage: english(0) };
const spouse = { education: 'less_than_secondary' as const };

describe('core factors', () => {
  it.each([
    [17, 0, 0], [18, 90, 99], [19, 95, 105], [20, 100, 110], [29, 100, 110], [30, 95, 105],
    [35, 70, 77], [40, 45, 50], [41, 35, 39], [44, 5, 6], [45, 0, 0],
  ])('age %i: %i with a spouse, %i without', (age, withSpouse, without) => {
    expect(calculateCrs({ ...base, age, spouse }).core.age).toBe(withSpouse);
    expect(calculateCrs({ ...base, age }).core.age).toBe(without);
  });

  it.each([
    ['secondary', 28, 30], ['one_year_post_secondary', 84, 90], ['two_year_post_secondary', 91, 98],
    ['bachelor', 112, 120], ['two_or_more_credentials', 119, 128], ['masters', 126, 135], ['phd', 140, 150],
  ] as const)('education %s: %i with a spouse, %i without', (education, withSpouse, without) => {
    expect(calculateCrs({ ...base, education, spouse }).core.education).toBe(withSpouse);
    expect(calculateCrs({ ...base, education }).core.education).toBe(without);
  });

  it.each([
    [3, 0, 0], [4, 6, 6], [5, 6, 6], [6, 8, 9], [7, 16, 17], [8, 22, 23], [9, 29, 31], [10, 32, 34], [12, 32, 34],
  ])('first language CLB %i: %i per ability with a spouse, %i without', (level, withSpouse, without) => {
    expect(calculateCrs({ ...base, firstLanguage: english(level), spouse }).core.firstLanguage).toBe(4 * withSpouse);
    expect(calculateCrs({ ...base, firstLanguage: english(level) }).core.firstLanguage).toBe(4 * without);
  });

  it('caps the second language at 22 with a spouse and 24 without', () => {
    expect(calculateCrs({ ...base, secondLanguage: clb(10), spouse }).core.secondLanguage).toBe(22);
    expect(calculateCrs({ ...base, secondLanguage: clb(10) }).core.secondLanguage).toBe(24);
  });
});

describe('labour market integration (rules of November 3, 2026)', () => {
  const lmi = (profile: Partial<Profile>) => calculateCrs({ ...base, ...profile }).core.labourMarketIntegration;

  it.each([[0, 0, 0], [1, 35, 40], [2, 46, 53], [3, 56, 64], [4, 63, 72], [5, 70, 80], [9, 70, 80]])(
    '%i years of Canadian work: %i with a spouse, %i without',
    (canadianExperience, withSpouse, without) => {
      expect(lmi({ canadianExperience, spouse })).toBe(withSpouse);
      expect(lmi({ canadianExperience })).toBe(without);
    },
  );

  it('adds high-wage experience to the length of work', () => {
    expect(lmi({ canadianExperience: 5, highWageExperience: 2 })).toBe(150);
    expect(lmi({ canadianExperience: 5, highWageExperience: 2, spouse })).toBe(140);
    expect(lmi({ canadianExperience: 1, highWageExperience: 1.5 })).toBe(80);
    expect(lmi({ canadianExperience: 1, highWageExperience: 1.3 })).toBe(60);
  });

  it('gives points for a high-wage job offer alone', () => {
    expect(lmi({ highWageJobOffer: 2 })).toBe(100);
    expect(lmi({ highWageJobOffer: 1.5 })).toBe(70);
    expect(lmi({ highWageJobOffer: 1.3 })).toBe(50);
  });

  it('keeps the better of work and job offer, never the sum', () => {
    expect(lmi({ canadianExperience: 1, highWageJobOffer: 2 })).toBe(100);
    expect(lmi({ canadianExperience: 5, highWageExperience: 1.5, highWageJobOffer: 2 })).toBe(120);
  });
});

describe('skill transferability', () => {
  const transfer = (profile: Partial<Profile>) => calculateCrs({ ...base, ...profile }).transferability;

  it.each([
    ['secondary', 9, 0], ['bachelor', 6, 0], ['bachelor', 7, 13], ['bachelor', 9, 25],
    ['two_or_more_credentials', 7, 25], ['masters', 9, 50],
  ] as const)('education %s with CLB %i: %i', (education, level, points) => {
    expect(transfer({ education, firstLanguage: english(level) }).education).toBe(points);
  });

  it('is decided by the lowest ability', () => {
    const abilities = { ...clb(9), writing: 8 };
    expect(transfer({ education: 'masters', firstLanguage: { language: 'english', abilities } }).education).toBe(25);
  });

  it('ignores the second official language', () => {
    expect(transfer({ education: 'masters', firstLanguage: english(6), secondLanguage: clb(10) }).education).toBe(0);
  });

  it('caps each combination at 50 and the section at 100', () => {
    const result = transfer({
      education: 'masters',
      firstLanguage: english(9),
      canadianExperience: 2,
      foreignExperience: 3,
      tradeCertificate: true,
    });
    expect(result).toEqual({ education: 50, foreignExperience: 50, tradeCertificate: 50, subtotal: 100 });
  });

  it.each([[4, 0], [5, 25], [6, 25], [7, 50]])('trade certificate with CLB %i: %i', (level, points) => {
    expect(transfer({ firstLanguage: english(level), tradeCertificate: true }).tradeCertificate).toBe(points);
  });
});

describe('spouse and additional points', () => {
  it('scores a spouse up to 40 points', () => {
    const result = calculateCrs({ ...base, spouse: { education: 'phd', language: clb(9), canadianExperience: 5 } });
    expect(result.spouse).toEqual({ education: 10, language: 20, canadianExperience: 10, subtotal: 40 });
  });

  it.each([
    ['French first, no English', french(7), undefined, 25],
    ['French first, English CLB 4', french(7), clb(4), 25],
    ['French first, English CLB 5', french(7), clb(5), 50],
    ['English first, French NCLC 7', english(5), clb(7), 50],
    ['English first, French NCLC 6', english(9), clb(6), 0],
    ['French below NCLC 7', french(6), clb(9), 0],
  ])('%s', (_name, firstLanguage, secondLanguage, points) => {
    const profile: Profile = { ...base, firstLanguage };
    if (secondLanguage) profile.secondLanguage = secondLanguage;
    expect(calculateCrs(profile).additional.french).toBe(points);
  });

  it('caps additional points at 600', () => {
    const result = calculateCrs({
      ...base,
      firstLanguage: french(9),
      secondLanguage: clb(5),
      provincialNomination: true,
      siblingInCanada: true,
      canadianEducation: 'three_or_more_years',
    });
    expect(result.additional.subtotal).toBe(600);
  });
});

describe('totals', () => {
  it('reaches 1,270 at most, with or without a spouse', () => {
    const best: Profile = {
      age: 25,
      education: 'phd',
      firstLanguage: french(10),
      secondLanguage: clb(10),
      canadianExperience: 5,
      highWageExperience: 2,
      foreignExperience: 3,
      provincialNomination: true,
    };
    // Alone: 570 core + 100 transferability + 600 additional. With a spouse: 530 + 40 + 100 + 600.
    expect(calculateCrs(best).total).toBe(1270);
    expect(calculateCrs({ ...best, spouse: { education: 'phd', language: clb(9), canadianExperience: 5 } }).total).toBe(1270);
  });
});

describe('input checks', () => {
  it.each<[string, Partial<Profile>]>([
    ['negative age', { age: -1 }],
    ['age that is not a number', { age: Number.NaN }],
    ['CLB level above 12', { firstLanguage: english(13) }],
    ['unknown education', { education: 'college' as never }],
    ['high-wage experience without Canadian work', { highWageExperience: 2 }],
  ])('rejects %s', (_name, change) => {
    expect(() => calculateCrs({ ...base, ...change })).toThrow(RangeError);
  });

  it('counts only full years', () => {
    expect(calculateCrs({ ...base, canadianExperience: 1.9 }).core.labourMarketIntegration).toBe(40);
  });
});
