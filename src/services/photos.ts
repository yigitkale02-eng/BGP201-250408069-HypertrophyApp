import { Platform } from 'react-native';
import { File, Paths } from 'expo-file-system';
import { readLocal, writeLocal } from './local';

export const angles = ['Ön', 'Yan', 'Arka'] as const;
export type Angle = (typeof angles)[number];
type Album = Partial<Record<Angle, string>>;
const keyFor = (uid: string, date: string) => 'photo.' + uid + '.' + date;

// Older versions stored absolute file URIs. Resolve only KaleFit's own filenames.
function ownedFile(value?: string) {
  const name = value?.split('/').pop();
  if (!name || !/^kalefit-\d+(?:-[a-z0-9]+)?\.(jpg|jpeg|png|webp|heic|heif|avif|gif)$/i.test(name)) return;
  return new File(Paths.document, name);
}

function discard(value?: string) {
  try {
    const file = ownedFile(value);
    if (file?.exists) file.delete();
  } catch {
    // Cleanup is best effort, and must never remove the original in the gallery.
  }
}

function resolve(album: Album): Album {
  const result: Album = {};
  for (const angle of angles) {
    const value = album[angle];
    if (!value) continue;
    if (Platform.OS === 'web') {
      if (value.startsWith('data:image/')) result[angle] = value;
    } else {
      const file = ownedFile(value);
      if (file?.exists) result[angle] = file.uri;
    }
  }
  return result;
}

export async function loadPhotos(uid: string, date: string) {
  return resolve(await readLocal<Album>(keyFor(uid, date), {}));
}

export async function savePhoto(uid: string, date: string, angle: Angle, uri: string | null) {
  const key = keyFor(uid, date);
  const album = await readLocal<Album>(key, {});
  const previous = album[angle];
  const localCopy = Platform.OS !== 'web' && !!uri;
  const ext = uri?.match(/\.(jpe?g|png|webp|heic|heif|avif|gif)$/i)?.[0].toLowerCase() ?? '.jpg';
  const name = 'kalefit-' + Date.now() + '-' + Math.random().toString(36).slice(2, 10) + ext;
  try {
    if (uri) {
      if (localCopy) new File(uri).copy(new File(Paths.document, name));
      album[angle] = localCopy ? name : uri;
    } else {
      delete album[angle];
    }
    await writeLocal(key, album);
  } catch {
    if (localCopy) discard(name);
    throw Error('Fotoğraf kaydedilemedi. Cihazda yeterli boş alan olduğunu kontrol et.');
  }
  if (Platform.OS !== 'web' && previous && !Object.values(album).includes(previous)) discard(previous);
  return resolve(album);
}
