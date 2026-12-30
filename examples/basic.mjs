import { calculateCrs, calculateFsw, highWageLevel } from '../dist/index.js';

const clb = (level) => ({ speaking: level, listening: level, reading: level, writing: level });

// A software developer (NOC 21232) with three years of work in Canada.
const profile = {
  age: 31,
  education: 'masters',
  firstLanguage: { language: 'french', abilities: clb(9) },
  secondLanguage: clb(7),
  canadianExperience: 3,
  highWageExperience: highWageLevel('21232'),
};

console.log(calculateCrs(profile));
console.log(calculateFsw(profile));
