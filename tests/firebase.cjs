// Yalnızca yerel Firebase Emulator Suite ve sahte proje kimliğiyle çalışır.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const ts = require('typescript');
const { connectAuthEmulator } = require('firebase/auth');
const { connectFirestoreEmulator, getDoc, doc, terminate } = require('firebase/firestore');
const { deleteApp } = require('firebase/app');
assert.equal(process.env.FIREBASE_AUTH_EMULATOR_HOST, '127.0.0.1:9198');
assert.equal(process.env.FIRESTORE_EMULATOR_HOST, '127.0.0.1:8788');
process.env.EXPO_PUBLIC_FIREBASE_PROJECT_ID = 'demo-kalefit';
process.env.EXPO_PUBLIC_FIREBASE_API_KEY = 'demo-local';
process.env.EXPO_PUBLIC_FIREBASE_APP_ID = 'demo-local';
process.env.EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN = 'localhost';

require.extensions['.ts'] = (module, file) => {
  let src = fs.readFileSync(file, 'utf8');
  if (file.endsWith('firebase.ts')) {
    // Node ortamında web oturumu kullanılır. Üretim servislerine dokunulmaz.
    src = src
      .replace("import { Platform } from 'react-native';", "const Platform={OS:'web'};")
      .replace("import AsyncStorage from '@react-native-async-storage/async-storage';", 'const AsyncStorage=null;');
  }
  module._compile(
    ts.transpileModule(src, {
      compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, esModuleInterop: true },
    }).outputText,
    file,
  );
};
const { FIREBASE_AUTH, FIRESTORE_DB, signIn, signOutUser } = require('../src/services/firebase');
connectAuthEmulator(FIREBASE_AUTH, 'http://127.0.0.1:9198', { disableWarnings: true });
connectFirestoreEmulator(FIRESTORE_DB, '127.0.0.1', 8788);
const { registerAccount, createAccount, saveLoginGender } = require('../src/services/authService');
const api = require('../src/services/firestoreService');
const { draft } = require('../src/utils/plans');
const { newProfile } = require('../src/utils/profile');
function once(watch, id) {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => {
      stop();
      reject(Error('Zaman aşımı'));
    }, 9000);
    const stop = watch(
      id,
      (...data) => {
        clearTimeout(timer);
        stop();
        resolve(data);
      },
      (e) => {
        clearTimeout(timer);
        stop();
        reject(e);
      },
    );
  });
}
async function run() {
  const email = 'test-' + Date.now() + '@example.invalid',
    pass = 'local-test-only';
  const profile = newProfile('Test'),
    plan = draft(profile, 'science', 6);
  const uid = await registerAccount(email, pass, profile);
  await signOutUser();
  assert.equal(FIREBASE_AUTH.currentUser, null);
  await assert.rejects(signIn(email, pass + 'x'));
  await signIn(email, pass);
  assert.equal(FIREBASE_AUTH.currentUser.uid, uid);
  await api.saveProgram(uid, plan);
  await saveLoginGender(uid, 'female');
  const [p, program] = await once(api.watchUserDocument, uid);
  assert.deepEqual(p, { ...profile, gender: 'female' });
  assert.deepEqual(program, plan);
  console.log('PASS kayıt, çıkış, hatalı parola, giriş, profil ve 6 günlük plan');
  const set = {
    id: '1',
    exerciseId: plan.days[0].exercises[0].exerciseId,
    weightKg: 10,
    reps: 8,
    rir: 2,
    setKind: 'working',
  };
  const row = {
    userId: uid,
    date: new Date().toISOString(),
    title: 'Test günü',
    duration: 30,
    readiness: null,
    sets: [set],
  };
  const id = await api.addWorkout(row);
  assert.equal((await once(api.watchWorkouts, uid))[0][0].id, id);
  await api.updateWorkoutSets(id, [{ ...set, weightKg: 12.5 }]);
  assert.equal((await once(api.watchWorkouts, uid))[0][0].sets[0].weightKg, 12.5);
  console.log('PASS antrenman ekleme, listeleme, güncelleme');
  await signOutUser();
  const other = await createAccount('other-' + email, pass);
  const denied = (e) => e.code === 'permission-denied';
  await assert.rejects(getDoc(doc(FIRESTORE_DB, 'users', uid)), denied);
  await assert.rejects(getDoc(doc(FIRESTORE_DB, 'workouts', id)), denied);
  await assert.rejects(api.updateWorkoutSets(id, [set]), denied);
  await assert.rejects(api.deleteWorkout(id), denied);
  await assert.rejects(api.addWorkout(row), denied);
  assert.deepEqual((await once(api.watchWorkouts, other))[0], []);
  await signOutUser();
  await assert.rejects(getDoc(doc(FIRESTORE_DB, 'workouts', id)), denied);
  await signIn(email, pass);
  await api.deleteWorkout(id);
  assert.equal((await once(api.watchWorkouts, uid))[0].length, 0);
  await api.saveProgram(uid, null);
  assert.equal((await once(api.watchUserDocument, uid))[1], null);
  await signOutUser();
  console.log('PASS hesaplar arası erişim reddi, oturumsuz erişim reddi ve silme');
}
run()
  .catch((e) => {
    console.error(e);
    process.exitCode = 1;
  })
  .finally(async () => {
    await terminate(FIRESTORE_DB);
    await deleteApp(FIREBASE_AUTH.app);
  });
