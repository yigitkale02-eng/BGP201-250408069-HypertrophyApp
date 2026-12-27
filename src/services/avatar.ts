import { Platform } from 'react-native';
import { File, Paths } from 'expo-file-system';
import { readLocal, writeLocal } from './local';

const keyFor = (uid: string) => 'avatar.' + uid;
const OWNED_NAME = /^kalefit-avatar-\d+-[a-z0-9]+\.(jpg|jpeg|png|webp|heic|heif|avif|gif)$/;

export async function loadAvatar(uid: string) {
  const value = await readLocal(keyFor(uid), '');
  if (Platform.OS === 'web') return value.startsWith('data:image/jpeg;base64,') ? value : '';
  // Only store the relative filename. The app directory can move on iOS.
  if (!OWNED_NAME.test(value)) return '';
  const file = new File(Paths.document, value);
  return file.exists ? file.uri : '';
}

function removeCopy(name: string) {
  if (!OWNED_NAME.test(name)) return;
  try {
    const old = new File(Paths.document, name);
    if (old.exists) old.delete();
  } catch {
    // A cleanup failure cannot roll back a successful save.
  }
}

export async function storeAvatar(uid: string, uri: string) {
  const key = keyFor(uid);
  if (Platform.OS === 'web') {
    await writeLocal(key, uri);
    return uri;
  }
  const previous = await readLocal(key, '');
  const ext = uri.match(/\.(jpe?g|png|webp|heic|heif|avif|gif)$/i)?.[0].toLowerCase() ?? '.jpg';
  const name = 'kalefit-avatar-' + Date.now() + '-' + Math.random().toString(36).slice(2, 10) + ext;
  const copy = uri ? new File(Paths.document, name) : null;
  try {
    if (copy) new File(uri).copy(copy);
    await writeLocal(key, copy ? name : '');
  } catch (error) {
    if (copy) removeCopy(name);
    throw error;
  }
  if (previous !== name) removeCopy(previous);
  return copy?.uri ?? '';
}
