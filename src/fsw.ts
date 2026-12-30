import { atClb, fullYears, hasAtLeast, lowest, sumAbilities, validate } from './internal.js';
import * as T from './tables.js';
import type { FswDetails, FswFailure, FswResult, Profile } from './types.js';

/** Index = CLB level, capped at 10. */
const FIRST_LANGUAGE = [0, 0, 0, 0, 0, 0, 0, 4, 5, 6, 6] as const;

function agePoints(age: number): number {
  const years = Math.floor(age);
  if (years < 18) return 0;
  return years <= 35 ? 12 : Math.max(0, 47 - years);
}

/** Federal Skilled Worker selection grid. The pass mark is 67 out of 100. */
export function calculateFsw(profile: Profile, details: FswDetails = {}): FswResult {
  validate(profile);
  const { spouse } = profile;
  const years = fullYears((profile.canadianExperience ?? 0) + (profile.foreignExperience ?? 0), 6);

  const adaptability =
    (hasAtLeast(spouse?.language, 4) ? 5 : 0) +
    (details.studiedInCanada ? 5 : 0) +
    (spouse && details.spouseStudiedInCanada ? 5 : 0) +
    ((profile.canadianExperience ?? 0) >= 1 ? 10 : 0) +
    ((spouse?.canadianExperience ?? 0) >= 1 ? 5 : 0) +
    (details.arrangedEmployment ? 5 : 0) +
    ((details.relativeInCanada ?? profile.siblingInCanada) ? 5 : 0);

  const points: FswResult['points'] = {
    firstLanguage: sumAbilities(profile.firstLanguage.abilities, (clb) => atClb(FIRST_LANGUAGE, clb)),
    secondLanguage: hasAtLeast(profile.secondLanguage, 5) ? 4 : 0,
    education: T.FSW_EDUCATION[profile.education],
    experience: T.FSW_EXPERIENCE[years]!,
    age: agePoints(profile.age),
    arrangedEmployment: details.arrangedEmployment ? 10 : 0,
    adaptability: Math.min(10, adaptability),
  };
  const total = Object.values(points).reduce((sum, value) => sum + value, 0);

  const failures: FswFailure[] = [];
  if (lowest(profile.firstLanguage.abilities) < 7) failures.push('language_below_clb_7');
  if (years < 1) failures.push('less_than_one_year_of_experience');
  if (profile.education === 'less_than_secondary') failures.push('no_secondary_diploma');
  if (total < T.FSW_PASS_MARK) failures.push('below_67_points');

  return { total, passes: failures.length === 0, failures, points };
}
