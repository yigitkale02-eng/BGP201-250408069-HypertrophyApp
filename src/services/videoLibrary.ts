import { Platform } from 'react-native';
import * as Picker from 'expo-image-picker';
import { File, Paths } from 'expo-file-system';
import { readLocal, writeLocal } from './local';

function owned(uri: string) {
  return uri.startsWith(Paths.document.uri + 'kalefit-clip-') && !uri.slice(Paths.document.uri.length).includes('/');
}
export async function savedClip(key: string) {
  const uri = await readLocal(key, '');
  return Platform.OS !== 'web' && uri && owned(uri) && new File(uri).exists ? uri : '';
}
export async function chooseClip(key: string) {
  const result = await Picker.launchImageLibraryAsync({ mediaTypes: ['videos'], allowsEditing: false });
  if (result.canceled) return null;
  const asset = result.assets[0];
  const type = (asset.fileName || asset.uri).match(/\.(mp4|mov|m4v|webm)$/i)?.[0] || '.mp4';
  const file = new File(Paths.document, 'kalefit-clip-' + Date.now() + type);
  const prev = await savedClip(key);
  new File(asset.uri).copy(file);
  try {
    await writeLocal(key, file.uri);
  } catch (error) {
    if (file.exists) file.delete();
    throw error;
  }
  if (prev && prev !== file.uri && owned(prev)) {
    const old = new File(prev);
    if (old.exists) old.delete();
  }
  return file.uri;
}
export async function forgetClip(key: string) {
  const prev = await savedClip(key);
  if (prev && owned(prev)) {
    const old = new File(prev);
    if (old.exists) old.delete();
  }
  await writeLocal(key, '');
}
