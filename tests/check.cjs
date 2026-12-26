const assert = require('node:assert/strict');
const fs = require('node:fs');
const ts = require('typescript');
require.extensions['.ts'] = (module, file) => {
  const output = ts.transpileModule(fs.readFileSync(file, 'utf8'), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, esModuleInterop: true },
  });
  module._compile(output.outputText, file);
};
const { EXERCISE_DATABASE: db, findExercise } = require('../src/data/exercises');
const { ZONES, inZone, zoneName } = require('../src/data/regions');
const { TEMPLATES, draft, asSets } = require('../src/utils/plans');
const { newProfile } = require('../src/utils/profile');
const { calculateEffectiveSets } = require('../src/utils/hypertrophyAnalyzer');
const { validateCredentials, validateSet } = require('../src/utils/validation');
const { EQUIP, MUSCLE } = require('../src/constants/labels');
const profile = newProfile('Test');
assert.equal(new Set(db.map((e) => e.id)).size, db.length);
for (const ex of db) {
  assert.ok(ex.primaryMuscles.length && ex.primaryMuscles.every((k) => MUSCLE[k]), ex.id);
  assert.ok(ex.equipment.length && ex.equipment.every((k) => EQUIP[k]), ex.id);
  assert.equal(findExercise(ex.id), ex);
}
for (const z of ZONES) {
  assert.ok(z.femalePath.startsWith('M') && z.femalePath.endsWith('Z') && z.path !== z.femalePath, zoneName(z));
  const group = db.filter((e) => inZone(e, z));
  if (z.first)
    assert.ok(
      group.some((e) => e.id === z.first),
      zoneName(z),
    );
  assert.ok(group.length, zoneName(z));
  console.log(zoneName(z), group.length);
}
for (const t of TEMPLATES) {
  const plan = draft(profile, t.id, t.count);
  assert.equal(plan.days.length, t.count, t.name);
  assert.equal(Object.keys(plan.schedule).length, t.count);
  for (const d of plan.days) {
    assert.ok(d.exercises.length > 0);
    for (const item of d.exercises) assert.ok(findExercise(item.exerciseId));
  }
  const volume = calculateEffectiveSets(asSets(plan.days), 'beginner');
  assert.ok(Object.values(volume).every(Number.isFinite));
}
assert.equal(validateSet('12,5', '10', '2').weightKg, 12.5);
assert.equal(validateSet('0', '10', '3').weightKg, 0);
assert.equal(validateSet('-1', '10', '2'), null);
assert.equal(validateSet('2', '1.5', '3'), null);
assert.equal(validateCredentials('test', 'pw').ok, false);
assert.equal(validateCredentials('a@b@c.com', '123456').ok, false);
for (const invalid of ['12..5', 'NaN', ' ', '2e2', '0x22']) assert.equal(validateSet(invalid, '10', '2'), null);
assert.equal(validateCredentials('test@example.org', '123456').ok, true);
console.log('PASS', db.length, 'egzersiz,', ZONES.length, 'alan,', TEMPLATES.length, 'plan');
require('./catalog.cjs');
require('./api.cjs');
require('./avatar.cjs');
require('./photos.cjs');
