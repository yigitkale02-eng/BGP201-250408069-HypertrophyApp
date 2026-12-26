// The Expo modules are replaced by a simulated phone. The app services run unchanged.
const assert = require('node:assert/strict');
const Module = require('node:module');
const platform = { OS: 'ios', Version: 18 };
const granted = { granted: true, canAskAgain: true };
const denied = { granted: false, canAskAgain: true };
const blocked = { granted: false, canAskAgain: false };
let camera = denied,
  request = granted,
  gallery = granted,
  canceled = false;
const calls = [];
const capture = async (kind, options) => {
  calls.push({ kind, options });
  return canceled ? { canceled: true, assets: null } : { canceled: false, assets: [{ uri: 'camera/snap.jpg' }] };
};
const picker = {
  getCameraPermissionsAsync: async () => camera,
  requestCameraPermissionsAsync: async () => {
    calls.push('request camera');
    return request;
  },
  getMediaLibraryPermissionsAsync: async () => {
    calls.push('check gallery');
    return gallery;
  },
  requestMediaLibraryPermissionsAsync: async () => {
    calls.push('request gallery');
    return request;
  },
  launchCameraAsync: async (options) => capture('camera', options),
  launchImageLibraryAsync: async (options) => capture('gallery', options),
};
const data = new Map();
const files = new Set(['camera/snap.jpg', 'gallery/photo.png', 'documents/kalefit-123.jpg']);
let fail = false;
class File {
  constructor(...parts) {
    this.uri = parts.join('/');
  }
  get exists() {
    return files.has(this.uri);
  }
  copy(to) {
    if (!this.exists) throw Error('missing');
    files.add(to.uri);
  }
  delete() {
    files.delete(this.uri);
  }
}
const dependencies = {
  'react-native': { Platform: platform },
  'expo-image-picker': picker,
  'expo-file-system': { File, Paths: { document: 'documents' } },
  './local': {
    readLocal: async (key, fallback) => structuredClone(data.get(key) ?? fallback),
    writeLocal: async (key, value) => {
      if (fail) throw Error('disk');
      data.set(key, structuredClone(value));
    },
  },
};
function load(service) {
  const path = require.resolve('../src/services/' + service + '.ts');
  const module = new Module(path);
  module.require = (id) => dependencies[id];
  module.load(path);
  return module.exports;
}
async function test() {
  const { selectImage, PhotoAccessError } = load('photoSource');
  const { angles, loadPhotos, savePhoto } = load('photos');
  const source = await selectImage('camera', 'avatar');
  assert.equal(source, 'camera/snap.jpg');
  assert.equal(calls.shift(), 'request camera');
  const shot = calls.shift();
  assert.equal(shot.kind, 'camera');
  assert.deepEqual(shot.options.mediaTypes, ['images']);
  assert.deepEqual(shot.options.aspect, [1, 1]);
  assert.equal(shot.options.allowsEditing, true);
  assert.equal(shot.options.exif, false);
  assert.equal(calls.length, 0);
  request = denied;
  await assert.rejects(selectImage('camera', 'progress'), (e) => e instanceof PhotoAccessError && !e.blocked);
  assert.deepEqual(calls.splice(0), ['request camera']);
  camera = blocked;
  await assert.rejects(selectImage('camera', 'avatar'), (e) => e instanceof PhotoAccessError && e.blocked);
  assert.equal(calls.length, 0);
  gallery = blocked;
  await assert.rejects(selectImage('gallery', 'progress'), (e) => e.blocked && /Galeri/.test(e.message));
  assert.deepEqual(calls.splice(0), ['check gallery']);
  platform.OS = 'android';
  platform.Version = 34;
  await selectImage('gallery', 'progress');
  assert.equal(calls.shift().kind, 'gallery');
  camera = granted;
  canceled = true;
  assert.equal(await selectImage('camera', 'progress'), null);
  assert.equal(calls.shift().options.allowsEditing, false);
  assert.equal(calls.length, 0);
  canceled = false;
  platform.Version = 32;
  gallery = denied;
  request = granted;
  await selectImage('gallery', 'progress');
  assert.deepEqual(calls.slice(0, 2), ['check gallery', 'request gallery']);
  assert.equal(calls[2].kind, 'gallery');
  console.log('PASS kamera, galeri, izin reddi, kapalı izin, ayarlardan dönüş, iptal, profil kırpma ve tam kadraj');
  const day = '2026-12-26';
  for (const angle of angles) await savePhoto('a', day, angle, source);
  const original = await loadPhotos('a', day);
  assert.equal(new Set(Object.values(original)).size, 3);
  assert.deepEqual(await loadPhotos('b', day), {});
  assert.deepEqual(await loadPhotos('a', '2026-12-25'), {});
  const before = files.size;
  fail = true;
  await assert.rejects(savePhoto('a', day, 'Ön', 'gallery/photo.png'));
  assert.deepEqual(await loadPhotos('a', day), original);
  assert.equal(files.size, before);
  fail = false;
  const updated = await savePhoto('a', day, 'Yan', 'gallery/photo.png');
  assert.ok(!files.has(original.Yan) && files.has(updated.Yan));
  assert.equal(updated.Ön, original.Ön);
  const remaining = await savePhoto('a', day, 'Yan', null);
  assert.equal(remaining.Yan, undefined);
  assert.ok(files.has('gallery/photo.png') && files.has(source) && !files.has(updated.Yan));
  data.set('photo.b.' + day, { Arka: 'file:///previous/kalefit-123.jpg', Yan: 'gallery/photo.png' });
  assert.deepEqual(await loadPhotos('b', day), { Arka: 'documents/kalefit-123.jpg' });
  console.log('PASS üç açı, hesap ve tarih ayrımı, eski kayıt, değiştirme, kaldırma, yazma hatasında geri alma');
}
test().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
