import { Platform } from 'react-native';
import * as Picker from 'expo-image-picker';
import { File, Paths } from 'expo-file-system';
export async function pickPhoto() {
  if (Platform.OS !== 'web') {
    const access = await Picker.requestMediaLibraryPermissionsAsync();
    if (!access.granted) throw Error('Galeri izni kapalı. Ayarlardan izin verebilir veya fotoğrafsız devam edebilirsin.');
  }
  const result = await Picker.launchImageLibraryAsync({
    mediaTypes: ['images'],
    allowsEditing: true,
    quality: 0.55,
    base64: Platform.OS === 'web',
  });
  if (result.canceled) return null;
  const asset = result.assets[0];
  if (Platform.OS === 'web') return asset.base64 ? 'data:image/jpeg;base64,' + asset.base64 : asset.uri;
  const file = new File(Paths.document, 'kalefit-' + Date.now() + '.jpg');
  new File(asset.uri).copy(file);
  return file.uri;
}
