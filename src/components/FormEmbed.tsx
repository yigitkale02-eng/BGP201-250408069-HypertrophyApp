import { applicationId } from 'expo-application';
import { WebView } from 'react-native-webview';
import { Text, View } from 'react-native';
import { embedUrl } from '../services/formVideo';
import { C, U } from '../constants/theme';

export function FormEmbed({ code, height }: { code: string; height: number }) {
  const unavailable = () => (
    <View style={[U.center, { height, padding: 16 }]}>
      <Text style={U.small}>Video açılamadı. YouTube bağlantısını kullanabilirsin.</Text>
    </View>
  );
  if (!applicationId) return unavailable();
  return (
    <View style={{ height }}>
      <WebView
        source={{ uri: embedUrl(code), headers: { Referer: 'https://' + applicationId.toLowerCase() + '/' } }}
        originWhitelist={['https://*']}
        allowsInlineMediaPlayback
        allowsFullscreenVideo
        mediaPlaybackRequiresUserAction={false}
        renderError={unavailable}
        style={{ flex: 1, backgroundColor: C.bg }}
      />
    </View>
  );
}
