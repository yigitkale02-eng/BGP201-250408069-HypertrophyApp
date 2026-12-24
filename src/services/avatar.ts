import { Platform } from 'react-native';
import { File, Paths } from 'expo-file-system';
import { launchImageLibraryAsync } from 'expo-image-picker';
import { readLocal, writeLocal } from './local';

const keyFor = (uid: string) => 'avatar.' + uid;
const ownedName = /^kalefit-avatar-\d+-[a-z0-9]+\.(jpg|jpeg|png|webp|heic|heif|avif|gif)$/;

async function webThumbnail(uri: string) {
  try {
    const image = document.createElement('img');
    image.src = uri;
    await image.decode();
    const size = Math.min(image.naturalWidth, image.naturalHeight);
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = Math.min(size, 512);
    const ctx = canvas.getContext('2d');
    if (!ctx || !size) throw Error('Görsel açılamadı.');
    ctx.drawImage(
      image,
      (image.naturalWidth - size) / 2,
      (image.naturalHeight - size) / 2,
      size,
      size,
      0,
      0,
      canvas.width,
      canvas.height,
    );
    return canvas.toDataURL('image/jpeg', 0.84);
  } finally {
    if (uri.startsWith('blob:')) URL.revokeObjectURL(uri);
  }
}

export async function pickAvatar() {
  const result = await launchImageLibraryAsync({
    mediaTypes: ['images'],
    allowsEditing: true,
    aspect: [1, 1],
    quality: 0.75,
  });
  if (result.canceled) return null;
  const { uri } = result.assets[0];
  return Platform.OS === 'web' ? webThumbnail(uri) : uri;
}

export async function loadAvatar(uid: string) {
  const value = await readLocal(keyFor(uid), '');
  if (Platform.OS === 'web') return value.startsWith('data:image/jpeg;base64,') ? value : '';
  // Only store the relative filename. The app directory can move on iOS.
  if (!ownedName.test(value)) return '';
  const file = new File(Paths.document, value);
  return file.exists ? file.uri : '';
}

function removeCopy(name: string) {
  if (!ownedName.test(name)) return;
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
