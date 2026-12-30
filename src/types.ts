export type EducationLevel =
  | 'less_than_secondary'
  | 'secondary'
  | 'one_year_post_secondary'
  | 'two_year_post_secondary'
  /** Bachelor's degree, or any program of three or more years. */
  | 'bachelor'
  /** Two or more credentials, one of them from a program of three or more years. */
  | 'two_or_more_credentials'
  /** Master's degree, or a professional degree needed to practise in a licensed profession. */
  | 'masters'
  | 'phd';

/** Canadian Language Benchmark (CLB) or NCLC level, per ability. */
export interface Abilities {
  speaking: number;
  listening: number;
  reading: number;
  writing: number;
}

export interface FirstLanguage {
  language: 'english' | 'french';
  abilities: Abilities;
}

/**
 * Median wage of the occupation, compared with the median wage in Canada:
 * at least 2 times, 1.5 times or 1.3 times. See `highWageLevel()`.
 */
export type HighWageLevel = 2 | 1.5 | 1.3;

export interface Spouse {
  education: EducationLevel;
  /** Results in the spouse's first official language. */
  language?: Abilities;
  /** Full years of skilled work in Canada. */
  canadianExperience?: number;
}

export interface Profile {
  age: number;
  education: EducationLevel;
  firstLanguage: FirstLanguage;
  /** Results in the other official language. */
  secondLanguage?: Abilities;
  /** Full years of skilled work in Canada, in the last 10 years. */
  canadianExperience?: number;
  /** Full years of skilled work outside Canada, in the last 10 years. */
  foreignExperience?: number;
  /** Highest level at which the candidate has 12 months of Canadian work in high-wage occupations. */
  highWageExperience?: HighWageLevel | undefined;
  /** Level of the occupation in a valid job offer, if it is a high-wage occupation. */
  highWageJobOffer?: HighWageLevel | undefined;
  /** Canadian certificate of qualification in a skilled trade. */
  tradeCertificate?: boolean;
  /** Credential earned in Canada. */
  canadianEducation?: 'one_or_two_years' | 'three_or_more_years';
  /** Brother or sister, 18 or older, living in Canada as a citizen or permanent resident. */
  siblingInCanada?: boolean;
  provincialNomination?: boolean;
  /**
   * Leave out when the spouse is not coming to Canada, or is already a Canadian
   * citizen or permanent resident: the official rules then score the candidate as single.
   */
  spouse?: Spouse;
}

export interface CrsResult {
  total: number;
  core: {
    age: number;
    education: number;
    firstLanguage: number;
    secondLanguage: number;
    /** Canadian work experience or high-wage job offer, whichever gives more points. */
    labourMarketIntegration: number;
    subtotal: number;
  };
  spouse: {
    education: number;
    language: number;
    canadianExperience: number;
    subtotal: number;
  };
  transferability: {
    education: number;
    foreignExperience: number;
    tradeCertificate: number;
    subtotal: number;
  };
  additional: {
    provincialNomination: number;
    french: number;
    canadianEducation: number;
    sibling: number;
    subtotal: number;
  };
}

/** Facts used only by the Federal Skilled Worker grid. */
export interface FswDetails {
  /** Valid job offer of at least one year in a TEER 0, 1, 2 or 3 occupation. */
  arrangedEmployment?: boolean;
  /** At least two academic years of full-time study in Canada. */
  studiedInCanada?: boolean;
  spouseStudiedInCanada?: boolean;
  /** Close relative living in Canada. Defaults to `siblingInCanada`. */
  relativeInCanada?: boolean;
}

export type FswFailure = 'language_below_clb_7' | 'less_than_one_year_of_experience' | 'no_secondary_diploma' | 'below_67_points';

export interface FswResult {
  total: number;
  /** True when the grid reaches 67 and the minimums checked here are met. */
  passes: boolean;
  failures: FswFailure[];
  points: {
    firstLanguage: number;
    secondLanguage: number;
    education: number;
    experience: number;
    age: number;
    arrangedEmployment: number;
    adaptability: number;
  };
}
