import type { CrsResult, EducationLevel, Points, Profile } from './internal.js';
import { atClb, fullYears, hasAtLeast, lowest, sumAbilities, validate } from './internal.js';
import * as T from './tables.js';

type Column = keyof Points;

/** Comprehensive Ranking System score, with the detail of every factor. */
export function calculateCrs(profile: Profile): CrsResult {
  validate(profile);
  const column: Column = profile.spouse ? 'with' : 'without';

  const core = coreFactors(profile, column);
  const spouse = spouseFactors(profile);
  const transferability = transferabilityFactors(profile);
  const additional = additionalFactors(profile);

  return {
    total: core.subtotal + spouse.subtotal + transferability.subtotal + additional.subtotal,
    core,
    spouse,
    transferability,
    additional,
  };
}

function agePoints(age: number, column: Column): number {
  const years = Math.floor(age);
  if (years >= 20 && years <= 29) return T.AGE_MAX[column];
  return T.AGE[years]?.[column] ?? 0;
}

function coreFactors(profile: Profile, column: Column): CrsResult['core'] {
  const age = agePoints(profile.age, column);
  const education = T.EDUCATION[profile.education][column];
  const firstLanguage = sumAbilities(profile.firstLanguage.abilities, (clb) => atClb(T.FIRST_LANGUAGE, clb)[column]);
  const secondLanguage = profile.secondLanguage
    ? Math.min(T.SECOND_LANGUAGE_MAX[column], sumAbilities(profile.secondLanguage, (clb) => atClb(T.SECOND_LANGUAGE, clb)))
    : 0;

  // Since November 3, 2026: Canadian work or a high-wage job offer, never both.
  const work =
    T.CANADIAN_EXPERIENCE[fullYears(profile.canadianExperience, 5)]![column] +
    (profile.highWageExperience ? T.HIGH_WAGE_EXPERIENCE[profile.highWageExperience] : 0);
  const offer = profile.highWageJobOffer ? T.HIGH_WAGE_JOB_OFFER[profile.highWageJobOffer] : 0;
  const labourMarketIntegration = Math.max(work, offer);

  return {
    age,
    education,
    firstLanguage,
    secondLanguage,
    labourMarketIntegration,
    subtotal: age + education + firstLanguage + secondLanguage + labourMarketIntegration,
  };
}

function spouseFactors({ spouse }: Profile): CrsResult['spouse'] {
  if (!spouse) return { education: 0, language: 0, canadianExperience: 0, subtotal: 0 };
  const education = T.SPOUSE_EDUCATION[spouse.education];
  const language = spouse.language ? sumAbilities(spouse.language, (clb) => atClb(T.SPOUSE_LANGUAGE, clb)) : 0;
  const canadianExperience = T.SPOUSE_CANADIAN_EXPERIENCE[fullYears(spouse.canadianExperience, 5)]!;
  return { education, language, canadianExperience, subtotal: education + language + canadianExperience };
}

/** Points move in steps of a quarter and a half: 13 or 25, then 25 or 50. */
function step(strongFactor: boolean, strongPartner: boolean): number {
  if (strongFactor && strongPartner) return 50;
  return strongFactor || strongPartner ? 25 : 13;
}

const TOP_EDUCATION: ReadonlySet<EducationLevel> = new Set(['two_or_more_credentials', 'masters', 'phd']);

function transferabilityFactors(profile: Profile): CrsResult['transferability'] {
  // Only the first official language counts here.
  const clb = lowest(profile.firstLanguage.abilities);
  const canadianYears = fullYears(profile.canadianExperience, 5);
  const foreignYears = fullYears(profile.foreignExperience, 3);

  const combine = (strong: boolean): number => {
    const withLanguage = clb >= 7 ? step(strong, clb >= 9) : 0;
    const withCanadianWork = canadianYears >= 1 ? step(strong, canadianYears >= 2) : 0;
    return Math.min(50, withLanguage + withCanadianWork);
  };

  const postSecondary = profile.education !== 'less_than_secondary' && profile.education !== 'secondary';
  const education = postSecondary ? combine(TOP_EDUCATION.has(profile.education)) : 0;
  const foreignExperience = foreignYears >= 1 ? combine(foreignYears >= 3) : 0;
  const tradeCertificate = !profile.tradeCertificate || clb < 5 ? 0 : clb >= 7 ? 50 : 25;

  return {
    education,
    foreignExperience,
    tradeCertificate,
    subtotal: Math.min(100, education + foreignExperience + tradeCertificate),
  };
}

function frenchPoints({ firstLanguage, secondLanguage }: Profile): number {
  const frenchIsFirst = firstLanguage.language === 'french';
  const french = frenchIsFirst ? firstLanguage.abilities : secondLanguage;
  const english = frenchIsFirst ? secondLanguage : firstLanguage.abilities;
  if (!hasAtLeast(french, 7)) return 0;
  return hasAtLeast(english, 5) ? 50 : 25;
}

function additionalFactors(profile: Profile): CrsResult['additional'] {
  const provincialNomination = profile.provincialNomination ? 600 : 0;
  const french = frenchPoints(profile);
  const canadianEducation =
    profile.canadianEducation === 'three_or_more_years' ? 30 : profile.canadianEducation === 'one_or_two_years' ? 15 : 0;
  const sibling = profile.siblingInCanada ? 15 : 0;
  return {
    provincialNomination,
    french,
    canadianEducation,
    sibling,
    subtotal: Math.min(600, provincialNomination + french + canadianEducation + sibling),
  };
}
