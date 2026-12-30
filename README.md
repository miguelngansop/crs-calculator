# crs-calculator

[![CI](https://github.com/miguelngansop/crs-calculator/actions/workflows/ci.yml/badge.svg)](https://github.com/miguelngansop/crs-calculator/actions/workflows/ci.yml)

A TypeScript library that calculates two scores for Canadian immigration through Express Entry:

- the **CRS score** (Comprehensive Ranking System), which ranks candidates in the pool;
- the **Federal Skilled Worker grid**, where 67 points out of 100 are needed to qualify.

It follows the rules in force since **November 3, 2026**, which replaced the points for Canadian work experience with a new *Labour Market Integration* factor. It has no runtime dependency.

## Example

A software developer, 31, with a master's degree and three years of work in Canada:

```ts
import { calculateCrs, calculateFsw, highWageLevel } from 'crs-calculator';

const clb = (level: number) => ({ speaking: level, listening: level, reading: level, writing: level });

const profile = {
  age: 31,
  education: 'masters',
  firstLanguage: { language: 'french', abilities: clb(9) },
  secondLanguage: clb(7),
  canadianExperience: 3,
  highWageExperience: highWageLevel('21232'), // NOC code → 1.5 times the median wage
} as const;

calculateCrs(profile).total; // 574
calculateFsw(profile).total; // 84
```

The result gives the points of every factor, so an app can show where the score comes from:

```js
{
  total: 574,
  core: { age: 99, education: 135, firstLanguage: 124, secondLanguage: 12, labourMarketIntegration: 104, subtotal: 474 },
  spouse: { education: 0, language: 0, canadianExperience: 0, subtotal: 0 },
  transferability: { education: 50, foreignExperience: 0, tradeCertificate: 0, subtotal: 50 },
  additional: { provincialNomination: 0, french: 50, canadianEducation: 0, sibling: 0, subtotal: 50 }
}
```

## Install

The package is not on npm. Install it from GitHub:

```bash
npm install github:miguelngansop/crs-calculator
```

It needs Node.js 20 or later.

## What changed on November 3, 2026

A candidate now gets points for one of these two, whichever gives more:

| Canadian work experience | High-wage job offer |
|---|---|
| Points for the number of years (up to 70 with a spouse, 80 without), plus 70, 40 or 20 points for 12 months in a high-wage occupation | 100, 70 or 50 points |

The three levels are occupations with a median wage of at least 2, 1.5 and 1.3 times the Canadian median. `highWageLevel()` returns the level of an occupation from its NOC code. The list contains 186 occupations.

## How the results are checked

- **Unit tests** cover the published tables, the caps and the limits between brackets.
- **Comparison with the government's calculator.** On December 30, 2026, I ran 200,000 random profiles through this library and through the code of the [official online tool](https://www.canada.ca/en/immigration-refugees-citizenship/services/immigrate-canada/express-entry/check-score.html). Every CRS total was the same. This comparison is not part of the test suite, because the official code is not mine to redistribute.

The Federal Skilled Worker grid has no official calculator to compare with. It is checked against the published tables only.

## Limits

- Language results must be given as CLB or NCLC levels. The library does not convert IELTS, CELPIP, PTE, TEF or TCF scores.
- `calculateFsw` checks the pass mark, the language minimum, one year of experience and a secondary diploma. It does not check proof of funds, admissibility or whether the work experience is recent and continuous.
- IRCC changes its rules and its occupation list from time to time. `RULES_EFFECTIVE_DATE` and `HIGH_WAGE_LIST_DATE` give the versions used here.

This project is independent from the Government of Canada. It gives an estimate, not immigration advice.

## Sources

- [CRS criteria](https://www.canada.ca/en/immigration-refugees-citizenship/services/immigrate-canada/express-entry/check-score/crs-criteria.html)
- [High-wage occupations](https://www.canada.ca/en/immigration-refugees-citizenship/services/immigrate-canada/express-entry/check-score/high-wage.html)
- [Federal Skilled Worker Program](https://www.canada.ca/en/immigration-refugees-citizenship/services/immigrate-canada/express-entry/who-can-apply/federal-skilled-workers.html)

## Development

```bash
npm install
npm test
npm run typecheck
```

## License

[MIT](LICENSE)
