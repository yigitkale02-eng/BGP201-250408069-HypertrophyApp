import { Platform } from 'react-native';
import * as Picker from 'expo-image-picker';

export type PhotoSource = 'camera' | 'gallery';
export type PhotoUse = 'avatar' | 'progress';

export class PhotoAccessError extends Error {
  constructor(
    source: PhotoSource,
    readonly blocked: boolean,
  ) {
    const name = source === 'camera' ? 'Kamera' : 'Galeri';
    const action = blocked
      ? 'Uygulama ayarlarından izin verebilirsin.'
      : 'Tekrar deneyebilir veya diğer seçeneği kullanabilirsin.';
    super(name + ' izni verilmedi. ' + action);
  }
}

async function checkAccess(source: PhotoSource) {
  // Android 13+ grants access to the selected file via the system photo picker.
  if (Platform.OS === 'web' || (source === 'gallery' && Platform.OS === 'android' && Number(Platform.Version) >= 33))
    return;
  const camera = source === 'camera';
  let permission = await (camera ? Picker.getCameraPermissionsAsync() : Picker.getMediaLibraryPermissionsAsync());
  if (!permission.granted && permission.canAskAgain) {
    permission = await (camera ? Picker.requestCameraPermissionsAsync() : Picker.requestMediaLibraryPermissionsAsync());
  }
  if (!permission.granted) throw new PhotoAccessError(source, !permission.canAskAgain);
}

export async function selectImage(source: PhotoSource, use: PhotoUse): Promise<string | null> {
  if (Platform.OS !== 'web') await checkAccess(source);
  const avatar = use === 'avatar';
  const options: Picker.ImagePickerOptions = {
    mediaTypes: ['images'],
    allowsEditing: avatar,
    ...(avatar ? { aspect: [1, 1] as [number, number] } : {}),
    quality: avatar ? 0.78 : 0.72,
    exif: false,
  };
  const result = await (source === 'camera' ? Picker.launchCameraAsync(options) : Picker.launchImageLibraryAsync(options));
  if (result.canceled) return null;
  const uri = result.assets[0]?.uri;
  if (!uri) throw Error('Görüntü alınamadı.');
  if (Platform.OS !== 'web') return uri;
  try {
    const image = document.createElement('img');
    image.src = uri;
    await image.decode();
    return webPhoto(image, image.naturalWidth, image.naturalHeight, use);
  } finally {
    if (uri.startsWith('blob:')) URL.revokeObjectURL(uri);
  }
}

export function webPhoto(input: CanvasImageSource, width: number, height: number, use: PhotoUse) {
  const avatar = use === 'avatar';
  const w = avatar ? Math.min(width, height) : width;
  const h = avatar ? w : height;
  if (!w || !h) throw Error('Görüntü hazır değil.');
  const scale = Math.min(1, (avatar ? 512 : 1200) / Math.max(w, h));
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.round(w * scale));
  canvas.height = Math.max(1, Math.round(h * scale));
  const ctx = canvas.getContext('2d');
  if (!ctx) throw Error('Görüntü oluşturulamadı.');
  ctx.drawImage(input, (width - w) / 2, (height - h) / 2, w, h, 0, 0, canvas.width, canvas.height);
  return canvas.toDataURL('image/jpeg', avatar ? 0.84 : 0.75);
}
