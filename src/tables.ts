import type { EducationLevel, HighWageLevel } from './types.js';

/** Date of the official rules these tables follow. */
export const RULES_EFFECTIVE_DATE = '2026-11-03';

/** Points for a candidate scored `with` or `without` a spouse. */
export interface Points {
  with: number;
  without: number;
}

const p = (withSpouse: number, without: number): Points => ({ with: withSpouse, without });

/** Ages 18 and 19, then 30 to 44. Ages 20 to 29 get the maximum. */
export const AGE: Readonly<Record<number, Points>> = {
  18: p(90, 99), 19: p(95, 105),
  30: p(95, 105), 31: p(90, 99), 32: p(85, 94), 33: p(80, 88), 34: p(75, 83),
  35: p(70, 77), 36: p(65, 72), 37: p(60, 66), 38: p(55, 61), 39: p(50, 55),
  40: p(45, 50), 41: p(35, 39), 42: p(25, 28), 43: p(15, 17), 44: p(5, 6),
};
export const AGE_MAX = p(100, 110);

export const EDUCATION: Readonly<Record<EducationLevel, Points>> = {
  less_than_secondary: p(0, 0),
  secondary: p(28, 30),
  one_year_post_secondary: p(84, 90),
  two_year_post_secondary: p(91, 98),
  bachelor: p(112, 120),
  two_or_more_credentials: p(119, 128),
  masters: p(126, 135),
  phd: p(140, 150),
};

/** Index = CLB level, capped at 10. */
export const FIRST_LANGUAGE: readonly Points[] = [
  p(0, 0), p(0, 0), p(0, 0), p(0, 0), p(6, 6), p(6, 6), p(8, 9), p(16, 17), p(22, 23), p(29, 31), p(32, 34),
];
export const SECOND_LANGUAGE: readonly number[] = [0, 0, 0, 0, 0, 1, 1, 3, 3, 6, 6];
export const SECOND_LANGUAGE_MAX = p(22, 24);

/** Index = full years, capped at 5. */
export const CANADIAN_EXPERIENCE: readonly Points[] = [p(0, 0), p(35, 40), p(46, 53), p(56, 64), p(63, 72), p(70, 80)];

export const HIGH_WAGE_EXPERIENCE: Readonly<Record<HighWageLevel, number>> = { 2: 70, 1.5: 40, 1.3: 20 };
export const HIGH_WAGE_JOB_OFFER: Readonly<Record<HighWageLevel, number>> = { 2: 100, 1.5: 70, 1.3: 50 };

export const SPOUSE_EDUCATION: Readonly<Record<EducationLevel, number>> = {
  less_than_secondary: 0,
  secondary: 2,
  one_year_post_secondary: 6,
  two_year_post_secondary: 7,
  bachelor: 8,
  two_or_more_credentials: 9,
  masters: 10,
  phd: 10,
};
export const SPOUSE_LANGUAGE: readonly number[] = [0, 0, 0, 0, 0, 1, 1, 3, 3, 5, 5];
export const SPOUSE_CANADIAN_EXPERIENCE: readonly number[] = [0, 5, 7, 8, 9, 10];

export const FSW_PASS_MARK = 67;
export const FSW_EDUCATION: Readonly<Record<EducationLevel, number>> = {
  less_than_secondary: 0,
  secondary: 5,
  one_year_post_secondary: 15,
  two_year_post_secondary: 19,
  bachelor: 21,
  two_or_more_credentials: 22,
  masters: 23,
  phd: 25,
};
/** Index = full years, capped at 6. */
export const FSW_EXPERIENCE: readonly number[] = [0, 9, 11, 11, 13, 13, 15];
