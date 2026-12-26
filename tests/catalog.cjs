const db = require(__dirname + '/../src/data/exercises').EXERCISE_DATABASE;
const names = Object.values(require(__dirname + '/../src/data/seriesNames.json')).flat();
const clips = require(__dirname + '/../src/data/clips.json');
const { difficulty, equipmentText, lengthType, lengthNote, muscleColors, strain } = require(
  __dirname + '/../src/utils/exerciseDetails',
);
const { toProgramExercise } = require(__dirname + '/../src/utils/programGenerator');
const { MUSCLE, LEVEL } = require(__dirname + '/../src/constants/labels');
const { ZONES, inZone } = require(__dirname + '/../src/data/regions');
const { asSets } = require(__dirname + '/../src/utils/plans');
const assert = require('node:assert/strict');
assert.equal(new Set(names).size, 298);
const fs = require('node:fs');
const path = require('node:path');
const root = path.join(__dirname, '..');
for (const e of db) {
  const item = toProgramExercise(e, 3);
  assert.equal(item.exerciseId, e.id);
  assert.doesNotMatch(equipmentText(e), /bilgisi sınırlı|özel istasyon/, e.name);
  assert.equal(asSets([{ id: 'all', title: 'Hepsi', exercises: [item] }]).length, 3, e.name);
  assert.ok(equipmentText(e) && LEVEL[difficulty(e)] && lengthNote(e) && lengthType(e), e.name);
  assert.ok(muscleColors(e)[e.primaryMuscles[0]], e.name);
  const load = strain(e, item.sets, item.targetRir.min);
  assert.ok(load.score > 0 && load.score <= 100 && load.label && load.hint, e.name);
}
const picks = names.map((name) => {
  const list = db.filter((e) => e.name === name && e.series);
  assert.equal(list.length, 1, name);
  const e = list[0];
  assert.ok(
    ZONES.some((z) => inZone(e, z)),
    name,
  );
  assert.ok(equipmentText(e) && LEVEL[difficulty(e)] && lengthNote(e) && lengthType(e), name);
  assert.ok(muscleColors(e)[e.primaryMuscles[0]], name);
  const s = strain(e, 3, 2);
  assert.ok(s.score > 0 && s.score <= 100 && s.label && s.hint, name);
  assert.ok(strain(e, 5, 1).score >= s.score);
  return e;
});
const manifest = require('./form-manifest.json');
const ids = require('../src/data/formIds.json');
const links = require('../src/data/formLinks.json');
const women = require('../src/data/womenForms.json');
const { clipModel } = require('../src/services/formVideo');
const { createHash } = require('node:crypto');
const { primaryVideo, remoteForm, embedUrl, videoUrl } = require('../src/services/formVideo');
for (const e of db) {
  for (const female of [true, false]) {
    const source = primaryVideo(e.id, female, e.formClip);
    const found = {
      hd: ids[e.id],
      women: women[e.id],
      youtube: links[e.id]?.video,
      remote: remoteForm(e.id, e.formClip)?.url,
    };
    assert.ok(found[source], e.name);
    if (clipModel(e.id) === (female ? 'female' : 'male')) assert.equal(source, 'hd');
    else if (female && women[e.id]) assert.equal(source, 'women');
  }
}
assert.equal(primaryVideo('reverse_pec', true), 'women');
assert.equal(primaryVideo('reverse_pec', false), 'hd');
assert.match(embedUrl(women.reverse_pec), /start=147/);
assert.match(videoUrl(women.reverse_pec), /t=147s/);
assert.equal(primaryVideo('smith_incline', false), 'youtube');
assert.equal(primaryVideo('machine_incline_press', false), 'hd');
assert.equal(primaryVideo('new-exercise', false), 'search');
console.log('PASS', db.length * 2, 'profil ve video kaynağı eşleşmesi');
const forms = path.join(root, 'assets/forms');
const code = /^[a-zA-Z0-9_-]{11}$/;
for (const [slug, record] of Object.entries(manifest)) {
  const buf = fs.readFileSync(path.join(forms, slug + '.mp4'));
  assert.equal(buf.length, record.bytes);
  assert.equal(createHash('sha256').update(buf).digest('hex'), record.sha256);
  assert.ok(fs.statSync(path.join(forms, slug + '.jpg')).size > 0);
}
for (const [id, slug] of Object.entries(ids)) assert.ok(manifest[slug], id);
for (const link of Object.values(links)) assert.match(link.video, code);
for (const video of Object.values(women)) assert.match(video, code);
for (const e of db) assert.ok(links[e.id] || ids[e.id] || clips[e.id], e.id);
const femaleCount = db.filter((e) => women[e.id] || clipModel(e.id) === 'female').length;
console.log(
  'PASS',
  db.length,
  'hareket için kaynak,',
  Object.keys(manifest).length,
  'HD klip,',
  femaleCount,
  'kadın video eşleşmesi',
);
for (const [id, v] of Object.entries(clips)) {
  assert.ok(db.some((e) => e.id === id));
  assert.ok(v.url.startsWith('https://wger.de/media/exercise-video/'));
  assert.ok(v.author);
}
const items = picks.map((e) => toProgramExercise(e, 3));
assert.equal(asSets([{ id: 'test', title: 'Test', exercises: items }]).length, 298 * 3);
assert.equal(new Set(items.map((e) => e.exerciseId)).size, 298);
const weighted = picks.find((e) => e.name === 'Weighted Dips');
assert.equal(difficulty(weighted), 'advanced');
assert.equal(weighted.defaultRepRange.min, 6);
assert.equal(strain(weighted, 3, 2).score, 80);
assert.ok(equipmentText(weighted).includes('Paralel bar'));
console.log('PASS', picks.length, 'hareket,', Object.keys(clips).length, 'video ve antrenman hedefleri');
if (process.argv.includes('--catalog')) {
  const refs = [
    '# KaleFit hareket formları',
    '',
    'Aynı ana hareketi kullanan varyasyonlar ortak kaynak içerebilir. Klipler ve bağlantılar hareket adına göre eşleştirilmiştir. Her bağlantının her cihazda oynayacağı garanti edilmez.',
    '',
    '| Hareket | Çevrimdışı HD | Kadın sporcu | Genel kaynak | wger |',
    '|---|---|---|---|---|',
  ];
  const yt = (v) => (v ? '[İzle](' + videoUrl(v) + ')' : '—');
  for (const { id, name } of db) {
    const hd = ids[id] ? '[' + clipModel(id) + '](../assets/forms/' + ids[id] + '.mp4)' : '—';
    refs.push(
      '| ' +
        [
          name.replaceAll('|', '/'),
          hd,
          yt(women[id]),
          yt(links[id]?.video) + (links[id]?.variant ? ' · ' + links[id].variant : ''),
          clips[id] ? '[İzle](' + clips[id].url + ')' : '—',
        ].join(' | ') +
        ' |',
    );
  }
  fs.writeFileSync('docs/form-kaynaklari.md', refs.join('\n') + '\n');
  const lines = [
    '# KaleFit hareket dizini',
    '',
    'Ekran kayıtlarıyla eşleştirilen ' +
      names.length +
      ' başlık var. İki kısaltılmış ad ayrıca listelendi. Hareket formlarının kaynakları ayrı dizindedir. Her satır program düzenleyicisinden seçilebilir. Farklı bölgelerde görülen aynı hareket tek kimlik taşır. Seviye ve kas boyu bilgileri KaleFit sınıflandırmasıdır. İlk sütundaki adı aramada kullanabilirsin.',
    '',
    '| Hareket | Ana kas | Ekipman | Seviye | Kas boyu |',
    '|---|---|---|---|---|',
  ];
  for (const e of picks.sort((a, b) => a.name.localeCompare(b.name)))
    lines.push(
      '| ' +
        [
          e.name,
          e.primaryMuscles.map((k) => MUSCLE[k]).join(', '),
          equipmentText(e),
          LEVEL[difficulty(e)],
          lengthType(e),
        ].join(' | ') +
        ' |',
    );
  lines.push(
    '',
    '## Video kaynakları',
    '',
    '[wger](https://wger.de/) üzerinden sunulan aşağıdaki videolar [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) ile lisanslıdır. Dosyalar değiştirilmeden kaynak adresinde oynatılır. Weighted Dips için temel Dips videosu ayrıca işaretlenmiştir.',
    '',
    '| Egzersiz | Kaynak video | Üreten |',
    '|---|---|---|',
  );
  for (const [id, v] of Object.entries(clips))
    lines.push('| ' + db.find((e) => e.id === id).name + ' | [' + v.title + '](' + v.url + ') | ' + v.author + ' |');
  const all = [
    '# KaleFit • Tüm egzersizler',
    '',
    'Çevrimdışı kataloğun tamamı. Isı haritası ve yük sınıfları yaklaşık değerlerdir.',
    '',
    '| Hareket | Ana kas | Ekipman | Seviye | Kas boyu | Örnek yük (3 set, 2 RIR) |',
    '|---|---|---|---|---|---|',
  ];
  for (const e of [...db].sort((a, b) => a.name.localeCompare(b.name)))
    all.push(
      '| ' +
        [
          e.name,
          e.primaryMuscles.map((k) => MUSCLE[k]).join(', '),
          equipmentText(e),
          LEVEL[difficulty(e)],
          lengthType(e),
          strain(e, 3, 2).label,
        ].join(' | ') +
        ' |',
    );
  fs.writeFileSync('docs/tum-egzersizler.md', all.join('\n') + '\n');
  fs.writeFileSync('docs/hareketler.md', lines.join('\n') + '\n');
}
