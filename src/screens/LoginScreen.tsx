import { useRef, useState, type ComponentRef } from 'react';
import {
  Pressable,
  useWindowDimensions,
  ImageBackground,
  type TextInput,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Text,
  View,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { Action, Button, Field, Logo, Icon } from '../components/Ui';
import { C, U } from '../constants/theme';
import { useAuth } from '../context/AuthContext';
import { validateCredentials } from '../utils/validation';
import { HAS_FIREBASE_CONFIG } from '../services/firebase';
import { resetPassword } from '../services/authService';
export function Account({ creating = false }: { creating?: boolean }) {
  const { visit, login, register, loginGender, chooseGender } = useAuth();
  const { height } = useWindowDimensions();
  const nameInput = useRef<ComponentRef<typeof TextInput>>(null),
    emailInput = useRef<ComponentRef<typeof TextInput>>(null),
    passwordInput = useRef<ComponentRef<typeof TextInput>>(null);
  const [name, setName] = useState(''),
    [email, setEmail] = useState(''),
    [pass, setPass] = useState('');
  const [busy, setBusy] = useState(false),
    [message, setMessage] = useState(''),
    [visible, show] = useState(false);
  async function submit(action: 'reset' | 'account' | 'guest') {
    if (busy) return;
    setMessage('');
    setBusy(true);
    try {
      if (action === 'guest') {
        if (!loginGender) return setMessage('Önce cinsiyetini seç.');
        return await visit();
      }
      if (creating && name.trim().length < 2) {
        nameInput.current?.focus();
        return setMessage('En az iki karakterli bir ad gir.');
      }
      const check = validateCredentials(email, action === 'reset' ? '123456' : pass);
      if (!check.ok) {
        (check.errors.email ? emailInput : passwordInput).current?.focus();
        return setMessage(check.errors.email ?? check.errors.password ?? 'Alanları kontrol et.');
      }
      if (!HAS_FIREBASE_CONFIG) return setMessage('Bu kurulumda Firebase ayarları eksik. Misafir olarak devam edebilirsin.');
      if (action === 'reset') {
        await resetPassword(email.trim());
        setMessage('Kayıtlı adres için gelen kutunu kontrol et.');
        return;
      }
      if (!loginGender) return setMessage('Önce cinsiyetini seç.');
      if (creating) await register(email.trim(), pass, name.trim());
      else await login(email.trim(), pass);
    } catch (e) {
      const code = typeof e === 'object' && e && 'code' in e ? String(e.code) : '';
      setMessage(
        code.includes('network')
          ? 'Bağlantı kurulamadı. İnterneti kontrol et.'
          : code.includes('already')
            ? 'Bu adres zaten kayıtlı. Giriş yapabilirsin.'
            : code.includes('invalid-credential')
              ? 'E-posta veya şifre hatalı.'
              : 'İşlem tamamlanamadı. Bilgilerini ve bağlantını kontrol et.',
      );
    } finally {
      setBusy(false);
    }
  }
  return (
    <KeyboardAvoidingView style={U.page} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={{ flexGrow: 1 }} keyboardShouldPersistTaps="handled">
        <ImageBackground
          imageStyle={{ width: '100%', height: '100%' }}
          source={require('../../assets/hero.png')}
          style={{ height: Math.max(135, Math.min(245, height * 0.25)) }}
        >
          <LinearGradient colors={[C.none, C.none, C.bg]} style={U.fill}>
            <SafeAreaView style={[U.fill, { justifyContent: 'space-between', paddingHorizontal: 22 }]}>
              {creating ? <Action label="Geri" name="arrow-back" onPress={() => router.back()} /> : <View />}
              <View>
                <Logo />
                <Text style={U.note}>ANTRENMAN GÜNLÜĞÜ</Text>
              </View>
            </SafeAreaView>
          </LinearGradient>
        </ImageBackground>
        <SafeAreaView edges={['bottom']} style={{ paddingHorizontal: 22, paddingVertical: 14, gap: 12 }}>
          <Text style={[U.title, { marginBottom: 4 }]}>{creating ? 'Hesap oluştur' : 'Giriş yap'}</Text>
          <View style={{ gap: 8 }}>
            <Text style={U.label}>Cinsiyet</Text>
            <View style={U.row}>
              {(['female', 'male'] as const).map((value) => {
                const on = loginGender === value;
                const label = value === 'female' ? 'Kadın' : 'Erkek';
                return (
                  <Pressable
                    key={value}
                    accessibilityRole="radio"
                    accessibilityLabel={label}
                    accessibilityState={{ checked: on }}
                    disabled={busy}
                    onPress={() => {
                      chooseGender(value);
                      setMessage('');
                    }}
                    style={[
                      U.row,
                      U.fill,
                      U.center,
                      {
                        borderRadius: 12,
                        height: 47,
                        backgroundColor: on ? C.deep : C.panel,
                        borderWidth: 1,
                        borderColor: on ? C.red : C.border,
                      },
                    ]}
                  >
                    <Icon name={value} color={on ? C.link : C.muted} size={19} />
                    <Text style={[U.label, { color: on ? C.white : C.muted }]}>{label}</Text>
                    {on && <Icon name="checkmark-circle" size={16} color={C.link} />}
                  </Pressable>
                );
              })}
            </View>
            <Text style={U.small}>Kas haritanı ve hareket gösterimlerini belirler.</Text>
          </View>
          {creating && (
            <Field
              inputRef={nameInput}
              returnKeyType="next"
              onSubmitEditing={() => emailInput.current?.focus()}
              placeholder="Adın"
              autoComplete="name"
              value={name}
              maxLength={45}
              onChangeText={setName}
            />
          )}
          <Field
            inputRef={emailInput}
            returnKeyType="next"
            onSubmitEditing={() => passwordInput.current?.focus()}
            placeholder="E-posta"
            keyboardType="email-address"
            autoComplete="email"
            autoCapitalize="none"
            value={email}
            onChangeText={setEmail}
          />
          <View>
            <Field
              inputRef={passwordInput}
              autoComplete={creating ? 'new-password' : 'current-password'}
              returnKeyType="done"
              placeholder="Şifre"
              autoCapitalize="none"
              secureTextEntry={!visible}
              value={pass}
              style={{ paddingRight: 50 }}
              onChangeText={setPass}
              onSubmitEditing={() => submit('account')}
            />
            <Action
              label="Şifre görünürlüğü"
              style={{ position: 'absolute', right: 4, top: 4 }}
              name={visible ? 'eye-off-outline' : 'eye-outline'}
              color={C.muted}
              onPress={() => show(!visible)}
            />
          </View>
          {!!message && (
            <Text accessibilityRole="alert" accessibilityLiveRegion="polite" style={U.danger}>
              {message}
            </Text>
          )}
          {!creating && (
            <Text accessibilityRole="button" style={[U.small, { alignSelf: 'flex-end' }]} onPress={() => submit('reset')}>
              Şifremi unuttum
            </Text>
          )}
          <Button label={creating ? 'Kayıt ol' : 'Giriş yap'} busy={busy} onPress={() => submit('account')} />
          <Button
            label={creating ? 'Zaten hesabım var' : 'Hesap oluştur'}
            mode="dark"
            onPress={() => (creating ? router.back() : router.push('/register'))}
          />
          {!creating && (
            <Button label="Misafir olarak devam et" mode="quiet" disabled={busy} onPress={() => submit('guest')} />
          )}
          {!creating && <Text style={[U.small, { textAlign: 'center' }]}>Misafir kayıtların bu cihazda saklanır.</Text>}
        </SafeAreaView>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
export default function LoginScreen() {
  return <Account />;
}
