// Run the real storage service against an in-memory phone file system.
const assert = require('node:assert/strict');
const Module = require('node:module');
const photos = new Set(['gallery/original.png', 'gallery/second.jpg']);
const data = new Map();
let failWrite = false;
class FakeFile {
  constructor(...parts) {
    this.uri = parts.join('/');
  }
  get exists() {
    return photos.has(this.uri);
  }
  copy(dest) {
    if (!this.exists) throw Error('missing');
    photos.add(dest.uri);
  }
  delete() {
    photos.delete(this.uri);
  }
}
const dependencies = {
  'react-native': { Platform: { OS: 'ios' } },
  'expo-file-system': { File: FakeFile, Paths: { document: 'documents' } },
  'expo-image-picker': { launchImageLibraryAsync: async () => ({ canceled: true }) },
  './local': {
    readLocal: async (key, fallback) => data.get(key) ?? fallback,
    writeLocal: async (key, value) => {
      if (failWrite) throw Error('full');
      data.set(key, value);
    },
  },
};
const path = require.resolve('../src/services/avatar.ts');
const avatar = new Module(path);
avatar.require = (id) => dependencies[id];
avatar.load(path);
const { pickAvatar, loadAvatar, storeAvatar } = avatar.exports;

async function test() {
  assert.equal(await pickAvatar(), null);
  const first = await storeAvatar('a', 'gallery/original.png');
  assert.equal(await loadAvatar('a'), first);
  assert.equal(await loadAvatar('b'), '');
  const other = await storeAvatar('b', 'gallery/original.png');
  assert.notEqual(other, first);

  failWrite = true;
  await assert.rejects(storeAvatar('a', 'gallery/second.jpg'), /full/);
  assert.equal(await loadAvatar('a'), first);
  assert.equal(photos.size, 4);
  failWrite = false;
  await assert.rejects(storeAvatar('a', 'missing'), /missing/);
  const next = await storeAvatar('a', 'gallery/second.jpg');
  assert.equal(await loadAvatar('a'), next);
  assert.ok(!photos.has(first));
  await storeAvatar('a', '');
  assert.equal(await loadAvatar('a'), '');
  assert.ok(!photos.has(next));
  assert.equal(await loadAvatar('b'), other);
  data.set('avatar.a', '../gallery/original.png');
  await storeAvatar('a', '');
  assert.ok(photos.has('gallery/original.png') && photos.has('gallery/second.jpg'));
  console.log('PASS profil fotoğrafı, iki kullanıcı, iptal, değiştirme, kaldırma ve kayıt hatası');
}
test().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
