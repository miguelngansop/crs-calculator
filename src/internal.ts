import type { Abilities, EducationLevel, Profile } from './types.js';
import { EDUCATION } from './tables.js';

export type { CrsResult, EducationLevel, Profile } from './types.js';
export type { Points } from './tables.js';

const ABILITIES = ['speaking', 'listening', 'reading', 'writing'] as const;

/** Value of a table indexed by CLB level. Levels above 10 count as 10. */
export function atClb<T>(table: readonly T[], clb: number): T {
  return table[Math.min(10, Math.floor(clb))]!;
}

export function sumAbilities(abilities: Abilities, points: (clb: number) => number): number {
  return ABILITIES.reduce((sum, ability) => sum + points(abilities[ability]), 0);
}

export function lowest(abilities: Abilities): number {
  return Math.min(...ABILITIES.map((ability) => abilities[ability]));
}

export function hasAtLeast(abilities: Abilities | undefined, clb: number): boolean {
  return abilities !== undefined && lowest(abilities) >= clb;
}

/** Only full years count: 1.9 years is 1. */
export function fullYears(years: number | undefined, max: number): number {
  return Math.min(max, Math.floor(years ?? 0));
}

function checkNumber(name: string, value: number, max: number): void {
  if (!Number.isFinite(value) || value < 0 || value > max) {
    throw new RangeError(`${name} must be a number from 0 to ${max}, got ${value}`);
  }
}

function checkAbilities(name: string, abilities: Abilities | undefined): void {
  if (!abilities) return;
  for (const ability of ABILITIES) checkNumber(`${name}.${ability}`, abilities[ability], 12);
}

function checkEducation(name: string, education: EducationLevel): void {
  if (!Object.hasOwn(EDUCATION, education)) throw new RangeError(`${name} is not a known level: ${education}`);
}

/** Reject impossible input instead of returning a wrong score. */
export function validate(profile: Profile): void {
  checkNumber('age', profile.age, 120);
  checkEducation('education', profile.education);
  checkAbilities('firstLanguage.abilities', profile.firstLanguage.abilities);
  checkAbilities('secondLanguage', profile.secondLanguage);
  checkNumber('canadianExperience', profile.canadianExperience ?? 0, 80);
  checkNumber('foreignExperience', profile.foreignExperience ?? 0, 80);
  if (profile.spouse) {
    checkEducation('spouse.education', profile.spouse.education);
    checkAbilities('spouse.language', profile.spouse.language);
    checkNumber('spouse.canadianExperience', profile.spouse.canadianExperience ?? 0, 80);
  }
  if (profile.highWageExperience && (profile.canadianExperience ?? 0) < 1) {
    throw new RangeError('highWageExperience needs at least one year of canadianExperience');
  }
}
