const assert = require('node:assert/strict');
const { fetchExercises } = require('../src/services/exerciseApi');
const local = require('../src/data/exercises').EXERCISE_DATABASE;
const row = {
  id: 91,
  translations: [{ language: 2, name: 'Test Squat' }],
  muscles: [{ name: 'Quadriceps femoris' }],
  equipment: [{ name: 'Barbell' }],
};
async function test() {
  const original = global.fetch;
  try {
    global.fetch = async () => ({
      ok: true,
      json: async () => ({
        results: [
          row,
          row,
          { ...row, id: 92 },
          null,
          {},
          { ...row, id: 93, translations: [{ language: 2, name: local[0].name }] },
        ],
      }),
    });
    const result = await fetchExercises();
    assert.equal(result.isFallback, false);
    assert.equal(result.exercises.length, local.length + 1);
    assert.equal(result.exercises.at(-1).id, 'wger-91');
    for (const error of [
      async () => {
        throw Error('offline');
      },
      async () => ({ ok: false, status: 503 }),
      async () => ({ ok: true, json: async () => ({ results: [null, { id: 1 }] }) }),
    ]) {
      global.fetch = error;
      const retry = await fetchExercises();
      assert.equal(retry.isFallback, true);
      assert.equal(retry.exercises.length, local.length);
    }
    console.log('PASS API, tekrar eden kayıt, hatalı yanıt, HTTP 503 ve çevrimdışı katalog');
    const { resolveForm } = require('../src/services/formVideo');
    const link = { kinetic: '00112233-4455-6677-8899-001122334455', video: '123456789ab' };
    global.fetch = async () => {
      throw Error('offline');
    };
    assert.equal(await resolveForm(link), link.video);
    global.fetch = async () => ({ ok: true, json: async () => ({ id: 'wrong', youtube: { videoId: 'abcdefghijk' } }) });
    assert.equal(await resolveForm(link), link.video);
    global.fetch = async () => ({
      ok: true,
      json: async () => ({ id: link.kinetic, youtube: { videoId: 'abcdefghijk' } }),
    });
    assert.equal(await resolveForm(link), 'abcdefghijk');
    await assert.rejects(resolveForm({ video: 'x' }));
    console.log('PASS hareket videosu API ve bağlantı yedeği');
  } finally {
    global.fetch = original;
  }
}
test().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
