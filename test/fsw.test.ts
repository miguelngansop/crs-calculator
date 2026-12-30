import { describe, expect, it } from 'vitest';
import { calculateFsw, highWageLevel, type Abilities, type Profile } from '../src/index.js';

const clb = (level: number): Abilities => ({ speaking: level, listening: level, reading: level, writing: level });
const base: Profile = {
  age: 30,
  education: 'bachelor',
  firstLanguage: { language: 'english', abilities: clb(9) },
  foreignExperience: 3,
};

describe('Federal Skilled Worker grid', () => {
  it('adds up a typical profile', () => {
    const result = calculateFsw(base);
    expect(result.points).toEqual({
      firstLanguage: 24, secondLanguage: 0, education: 21, experience: 11, age: 12, arrangedEmployment: 0, adaptability: 0,
    });
    expect(result).toMatchObject({ total: 68, passes: true, failures: [] });
  });

  it.each([[17, 0], [18, 12], [35, 12], [36, 11], [40, 7], [46, 1], [47, 0], [60, 0]])('age %i: %i', (age, points) => {
    expect(calculateFsw({ ...base, age }).points.age).toBe(points);
  });

  it.each([[0, 0], [1, 9], [2, 11], [3, 11], [4, 13], [5, 13], [6, 15], [12, 15]])('%i years of work: %i', (years, points) => {
    expect(calculateFsw({ ...base, foreignExperience: years }).points.experience).toBe(points);
  });

  it('scores each ability on its own', () => {
    const abilities = { speaking: 7, listening: 8, reading: 9, writing: 10 };
    expect(calculateFsw({ ...base, firstLanguage: { language: 'english', abilities } }).points.firstLanguage).toBe(21);
  });

  it('explains why a profile does not pass', () => {
    const weak: Profile = { ...base, education: 'less_than_secondary', foreignExperience: 0, firstLanguage: { language: 'english', abilities: clb(6) } };
    expect(calculateFsw(weak).failures).toEqual([
      'language_below_clb_7', 'less_than_one_year_of_experience', 'no_secondary_diploma', 'below_67_points',
    ]);
  });

  it('caps adaptability at 10', () => {
    const result = calculateFsw({ ...base, canadianExperience: 1, siblingInCanada: true }, { studiedInCanada: true, arrangedEmployment: true });
    expect(result.points.adaptability).toBe(10);
    expect(result.points.arrangedEmployment).toBe(10);
  });
});

describe('high-wage occupations', () => {
  it.each([['21311', 1.5], ['31102', 2], ['72200', undefined], ['21232', 1.5], [' 92010 ', 1.3]] as const)('NOC %s: %s', (code, level) => {
    expect(highWageLevel(code)).toBe(level);
  });
});
