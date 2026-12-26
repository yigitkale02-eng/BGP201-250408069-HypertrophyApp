import { useEffect, useRef, useState } from 'react';
import { Linking, Platform, Text, View } from 'react-native';
import { PhotoAccessError, selectImage, webPhoto, type PhotoSource, type PhotoUse } from '../services/photoSource';
import { U } from '../constants/theme';
import { Button } from './Ui';

type Props = {
  purpose: PhotoUse;
  busy: boolean;
  setBusy: (value: boolean) => void;
  onSelect: (uri: string) => void;
};

// The web preview needs getUserMedia because a file input may open only the gallery.
function BrowserCamera({ purpose, finish }: { purpose: PhotoUse; finish: (uri?: string, error?: string) => void }) {
  const video = useRef<HTMLVideoElement>(null);
  const [ready, setReady] = useState(false);
  const [facing, setFacing] = useState(purpose === 'avatar' ? 'user' : 'environment');
  const latest = useRef(finish);
  useEffect(() => {
    latest.current = finish;
  }, [finish]);
  useEffect(() => {
    let active = true;
    let stream: MediaStream | undefined;
    const node = video.current;
    const stop = () => stream?.getTracks().forEach((track) => track.stop());
    const exit = () => {
      stop();
      if (active) latest.current();
    };
    const visibility = () => {
      if (document.hidden) exit();
    };
    async function start() {
      if (!node || !navigator.mediaDevices?.getUserMedia) {
        latest.current(undefined, 'Kamera için HTTPS veya localhost kullan. Galeriden de seçebilirsin.');
        return;
      }
      try {
        stream = await navigator.mediaDevices.getUserMedia({ audio: false, video: { facingMode: { ideal: facing } } });
        if (!active) return stop();
        node.srcObject = stream;
        await node.play();
        if (active) setReady(true);
      } catch (error) {
        if (!active) return;
        const denied = error instanceof Error && error.name === 'NotAllowedError';
        latest.current(
          undefined,
          denied
            ? 'Kamera izni verilmedi. Tarayıcıdaki site ayarlarından kameraya izin verebilir veya galeriden seçebilirsin.'
            : 'Kamera açılamadı. Kamerayı kullanan diğer uygulamaları kapat veya galeriden seç.',
        );
      }
    }
    void start();
    document.addEventListener('visibilitychange', visibility);
    window.addEventListener('pagehide', exit);
    return () => {
      active = false;
      document.removeEventListener('visibilitychange', visibility);
      window.removeEventListener('pagehide', exit);
      stop();
      if (node) node.srcObject = null;
    };
  }, [facing]);

  function capture() {
    const node = video.current;
    if (!node || !ready) return;
    try {
      finish(webPhoto(node, node.videoWidth, node.videoHeight, purpose));
    } catch {
      finish(undefined, 'Fotoğraf çekilemedi. Tekrar dene.');
    }
  }

  return (
    <View style={{ gap: 8 }}>
      <video
        ref={video}
        muted
        playsInline
        aria-label="Kamera önizlemesi"
        style={{ width: '100%', height: 'min(34vh, 320px)', objectFit: 'contain', borderRadius: 12 }}
      />
      {!ready && <Text style={U.small}>Kamera izni bekleniyor…</Text>}
      <Button label="Çek" icon="camera" disabled={!ready} onPress={capture} />
      <View style={U.row}>
        <Button
          small
          style={U.fill}
          mode="dark"
          label="Kamerayı çevir"
          disabled={!ready}
          onPress={() => {
            setReady(false);
            setFacing(facing === 'user' ? 'environment' : 'user');
          }}
        />
        <Button small mode="quiet" label="Vazgeç" onPress={() => finish()} />
      </View>
    </View>
  );
}

export function PhotoSources({ purpose, busy, setBusy, onSelect }: Props) {
  const [camera, openCamera] = useState(false);
  const [message, warn] = useState('');
  const [blocked, showSettings] = useState(false);
  const pending = useRef(false);

  function finish(uri?: string, error?: string) {
    openCamera(false);
    pending.current = false;
    setBusy(false);
    if (error) warn(error);
    if (uri) onSelect(uri);
  }
  async function choose(source: PhotoSource) {
    if (pending.current || busy) return;
    pending.current = true;
    setBusy(true);
    warn('');
    showSettings(false);
    if (Platform.OS === 'web' && source === 'camera') {
      openCamera(true);
      return;
    }
    try {
      const uri = await selectImage(source, purpose);
      finish(uri ?? undefined);
    } catch (error) {
      if (error instanceof PhotoAccessError) {
        showSettings(error.blocked);
        finish(undefined, error.message);
      } else {
        finish(
          undefined,
          source === 'camera'
            ? 'Kamera açılamadı. Cihazın kamerasını kontrol et veya galeriden seç.'
            : 'Galeri açılamadı. Farklı bir fotoğrafla tekrar dene.',
        );
      }
    }
  }

  if (camera) return <BrowserCamera purpose={purpose} finish={finish} />;
  return (
    <View style={{ gap: 8 }}>
      <Button
        small={purpose === 'avatar'}
        label="Fotoğraf çek"
        icon="camera-outline"
        disabled={busy}
        onPress={() => choose('camera')}
      />
      <Button
        small={purpose === 'avatar'}
        mode="dark"
        label="Galeriden seç"
        icon="images-outline"
        disabled={busy}
        onPress={() => choose('gallery')}
      />
      {!!message && (
        <Text accessibilityRole="alert" style={U.danger}>
          {message}
        </Text>
      )}
      {blocked && (
        <Button
          small
          mode="outline"
          label="Ayarları aç"
          icon="settings-outline"
          onPress={() => Linking.openSettings().catch(() => warn('Cihaz ayarlarından uygulama izinlerini kontrol et.'))}
        />
      )}
    </View>
  );
}
