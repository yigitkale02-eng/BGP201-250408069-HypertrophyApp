import { Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { getApp, getApps, initializeApp } from 'firebase/app';
import {
  getAuth,
  getReactNativePersistence,
  initializeAuth,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut,
} from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import type { AuthUser } from '../types';

const firebaseApiKey = process.env.EXPO_PUBLIC_FIREBASE_API_KEY?.trim();

export const hasFirebaseConfig = !!(
  firebaseApiKey &&
  process.env.EXPO_PUBLIC_FIREBASE_PROJECT_ID &&
  process.env.EXPO_PUBLIC_FIREBASE_APP_ID
);

const firebaseConfig = {
  apiKey: firebaseApiKey || 'unconfigured',
  authDomain: process.env.EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.EXPO_PUBLIC_FIREBASE_PROJECT_ID || 'kalefit-offline',
  appId: process.env.EXPO_PUBLIC_FIREBASE_APP_ID,
};

const app = getApps().length ? getApp() : initializeApp(firebaseConfig);

const isAlreadyInitialized = (error: unknown): boolean =>
  typeof error === 'object' && error !== null && 'code' in error && error.code === 'auth/already-initialized';

export const auth = (() => {
  if (Platform.OS === 'web') return getAuth(app);
  try {
    return initializeAuth(app, { persistence: getReactNativePersistence(AsyncStorage) });
  } catch (error) {
    if (isAlreadyInitialized(error)) return getAuth(app);
    throw error;
  }
})();

export const db = getFirestore(app);

export const signIn = async (email: string, password: string) => {
  const { user } = await signInWithEmailAndPassword(auth, email, password);
  return { uid: user.uid };
};
export const signOutUser = (): Promise<void> => signOut(auth);
export const watchAuth = (onChange: (user: AuthUser | null) => void) =>
  onAuthStateChanged(auth, (u) => onChange(u ? { uid: u.uid, email: u.email ?? '' } : null));
