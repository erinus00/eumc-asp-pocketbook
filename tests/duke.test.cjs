// Run with node tests/duke.test.cjs. No packages, server or patient records required.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const context = { window: { EUMC_ASP: {} } };
vm.runInNewContext(fs.readFileSync(path.join(__dirname, '../js/duke.js'), 'utf8'), context);
const { evaluate } = context.window.EUMC_ASP.duke;

function check(ids, status, M, m) {
  const out = evaluate(ids);
  assert.equal(out.status, status, 'Result for ' + ids);
  assert.equal(out.major.length, M, 'Major count for ' + ids);
  assert.equal(out.minor.length, m, 'Minor count for ' + ids);
}

// Reference combinations from Fowler et al. 2023, Table 1. The checklist
// distinguishes an unfinished workup from final classification after review.
const matrix = [
  ['pending', 'pending', 'pending', 'possible', 'possible', 'definite', 'definite', 'definite'],
  ['pending', 'possible', 'possible', 'definite', 'definite', 'definite', 'definite', 'definite'],
  Array(8).fill('definite')
];
const flags = ['predisposition', 'fever', 'vascular', 'immune', 'minorMicro', 'petEarly', 'murmur'];
let combinations = 0;
for (const major of [[], ['typical'], ['ct'], ['surgery'], ['typical', 'ct'], ['typical', 'surgery']]) {
  for (let mask = 0; mask < 128; ++mask) {
    const minor = flags.filter((_, i) => (mask & (1 << i)) !== 0);
    const M = major.length;
    const m = minor.filter(flag => !(flag === 'minorMicro' && major.includes('typical'))).length;
    const expected = matrix[M][m];
    const selection = [...major, ...minor];
    check(selection, selection.length ? expected : 'empty', M, m);
    check([...selection, 'complete'], expected === 'pending' ? 'rejected' : expected, M, m);
    combinations += 2;
  }
}
for (const finding of ['typical', 'atypical', 'naat', 'coxiella', 'bartonella']) {
  check([finding, 'minorMicro', 'fever'], 'possible', 1, 1);
  check([finding, 'surgery'], 'definite', 2, 0);
}
for (const finding of ['echo', 'ct', 'regurg', 'dehiscence', 'petMajor']) {
  check([finding, 'surgery'], 'pending', 1, 0);
  check([finding, 'typical'], 'definite', 2, 0);
}
check(['echo', 'ct', 'regurg', 'dehiscence', 'petMajor', 'petEarly', 'murmur', 'surgery'], 'pending', 1, 0);
check(['typical', 'atypical', 'naat', 'coxiella', 'bartonella'], 'pending', 1, 0);
check(['predisposition', 'predisposition', 'fever'], 'pending', 0, 2);
check(['ct', 'murmur'], 'possible', 1, 1);
check(['echo', 'murmur'], 'pending', 1, 0);
check(['petMajor', 'petEarly'], 'pending', 1, 0);
for (const finding of ['organism', 'histology']) {
  check([finding, 'surgery'], 'definite', 0, 0);
  assert.equal(evaluate([finding]).pathology, true);
  check([finding, 'noRelapse'], 'conflict', 0, 0);
}
for (const key of ['alternativeInfection', 'alternativeOther', 'noRelapse', 'negativeSurgery']) {
  check([key], 'rejected', 0, 0);
  check([key, 'predisposition', 'fever', 'immune'], 'rejected', 0, 3);
  check([key, 'typical', 'echo'], 'conflict', 2, 0);
}
check(['alternativeOther', 'minorMicro'], 'conflict', 0, 1);
check(['alternativeInfection', 'echo'], 'conflict', 1, 0);
check(['negativeSurgery', 'surgery'], 'conflict', 1, 0);
console.log('Duke-ISCVID: ' + combinations + ' clinical combinations and targeted checks passed.');
