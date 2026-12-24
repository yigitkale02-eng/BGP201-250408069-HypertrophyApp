import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { signIn, signOutUser, watchAuth } from '../services/firebase';
import { registerAccount, saveLoginGender } from '../services/authService';
import { saveProfile, watchUserDocument, firestoreErrorMessage } from '../services/firestoreService';
import { newProfile } from '../utils/profile';
import type { AuthUser, UserProfile, Gender } from '../types';
interface Session {
  user: AuthUser | null;
  profile: UserProfile;
  busy: boolean;
  guest: boolean;
  error: string;
  login: (email: string, pass: string) => Promise<void>;
  loginGender?: Gender;
  chooseGender: (gender: Gender) => void;
  register: (email: string, pass: string, name: string) => Promise<void>;
  visit: () => Promise<void>;
  logout: () => Promise<void>;
  updateProfile: (next: UserProfile) => Promise<void>;
}
const AuthContext = createContext<Session | null>(null);
const GUEST = 'guest.v2';
export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [ready, setReady] = useState(false);
  const [profile, setProfile] = useState(newProfile('Sporcu'));
  const [error, setError] = useState('');
  const [loginGender, chooseGender] = useState<Gender>();
  const guest = user?.uid === GUEST;
  useEffect(
    () =>
      watchAuth((next) => {
        setError('');
        setReady(true);
        setUser(next);
        setProfile(newProfile('Sporcu'));
      }),
    [],
  );
  useEffect(() => {
    if (!user || guest) return;
    return watchUserDocument(
      user.uid,
      (next) => {
        if (next) setProfile(next);
      },
      (e) => setError(firestoreErrorMessage(e)),
    );
  }, [user, guest]);
  async function login(email: string, pass: string) {
    const account = await signIn(email, pass);
    if (loginGender) {
      try {
        await saveLoginGender(account.uid, loginGender);
      } catch {
        setError('Cinsiyet tercihin kaydedilemedi. Profilinden tekrar deneyebilirsin.');
      }
    }
  }
  async function visit() {
    const saved = await AsyncStorage.getItem(GUEST);
    const next: UserProfile = saved ? JSON.parse(saved) : newProfile('Misafir');
    next.gender = loginGender ?? next.gender;
    await AsyncStorage.setItem(GUEST, JSON.stringify(next));
    setProfile(next);
    setUser({ uid: GUEST, email: '' });
    setError('');
  }
  async function updateProfile(next: UserProfile) {
    if (!user) return;
    if (guest) await AsyncStorage.setItem(GUEST, JSON.stringify(next));
    else await saveProfile(user.uid, next);
    setProfile(next);
  }
  async function logout() {
    if (!guest) await signOutUser();
    chooseGender(undefined);
    setUser(null);
    setProfile(newProfile('Sporcu'));
  }
  async function register(email: string, pass: string, name: string) {
    const next = { ...newProfile(name), gender: loginGender ?? ('male' as const) };
    try {
      await registerAccount(email, pass, next);
      setProfile(next);
    } catch (e) {
      setError('Kayıt tamamlanamadı. Bağlantını kontrol et.');
      throw e;
    }
  }
  return (
    <AuthContext.Provider
      value={{
        user,
        profile,
        busy: !ready,
        guest,
        error,
        visit,
        login,
        loginGender,
        chooseGender,
        register,
        logout,
        updateProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw Error('Oturum hazır değil');
  return context;
}
