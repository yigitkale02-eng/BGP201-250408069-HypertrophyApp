import type { ExpoConfig } from 'expo/config';
const APP_CONFIG: ExpoConfig = {
  name: 'KaleFit',
  slug: 'BGP201-250408069-HypertrophyApp',
  scheme: 'kalefit',
  version: '1.1.0',
  orientation: 'portrait',
  icon: './assets/icon.png',
  userInterfaceStyle: 'dark',
  plugins: [
    'expo-router',
    'expo-font',
    'expo-asset',
    'expo-video',
    'expo-secure-store',
    [
      'expo-image-picker',
      {
        photosPermission: 'KaleFit seçtiğin fotoğrafı veya egzersiz klibini cihazına eklemek için galeriye erişir.',
        cameraPermission: 'KaleFit, profil ve ilerleme fotoğraflarını çekebilmen için kameraya erişmek istiyor.',
        microphonePermission: false,
      },
    ],
    ['expo-audio', { microphonePermission: false, recordAudioAndroid: false, enableBackgroundPlayback: false }],
  ],
  ios: { supportsTablet: true },
  android: {
    adaptiveIcon: {
      backgroundColor: '#080808',
      foregroundImage: './assets/android-icon-foreground.png',
      monochromeImage: './assets/android-icon-monochrome.png',
    },
  },
  web: { favicon: './assets/favicon.png', bundler: 'metro' },
};
export default APP_CONFIG;
