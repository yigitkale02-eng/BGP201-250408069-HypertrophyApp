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

const FIREBASE_API_KEY = process.env.EXPO_PUBLIC_FIREBASE_API_KEY?.trim();

export const HAS_FIREBASE_CONFIG = !!(
  FIREBASE_API_KEY &&
  process.env.EXPO_PUBLIC_FIREBASE_PROJECT_ID &&
  process.env.EXPO_PUBLIC_FIREBASE_APP_ID
);

const FIREBASE_CONFIG = {
  apiKey: FIREBASE_API_KEY || 'unconfigured',
  authDomain: process.env.EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.EXPO_PUBLIC_FIREBASE_PROJECT_ID || 'kalefit-offline',
  appId: process.env.EXPO_PUBLIC_FIREBASE_APP_ID,
};

const FIREBASE_APP = getApps().length ? getApp() : initializeApp(FIREBASE_CONFIG);

const isAlreadyInitialized = (error: unknown): boolean =>
  typeof error === 'object' && error !== null && 'code' in error && error.code === 'auth/already-initialized';

export const FIREBASE_AUTH = (() => {
  if (Platform.OS === 'web') return getAuth(FIREBASE_APP);
  try {
    return initializeAuth(FIREBASE_APP, { persistence: getReactNativePersistence(AsyncStorage) });
  } catch (error) {
    if (isAlreadyInitialized(error)) return getAuth(FIREBASE_APP);
    throw error;
  }
})();

export const FIRESTORE_DB = getFirestore(FIREBASE_APP);

export const signIn = async (email: string, password: string) => {
  const { user } = await signInWithEmailAndPassword(FIREBASE_AUTH, email, password);
  return { uid: user.uid };
};
export const signOutUser = (): Promise<void> => signOut(FIREBASE_AUTH);
export const watchAuth = (onChange: (user: AuthUser | null) => void) =>
  onAuthStateChanged(FIREBASE_AUTH, (u) => onChange(u ? { uid: u.uid, email: u.email ?? '' } : null));
