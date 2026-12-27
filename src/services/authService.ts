import { sendPasswordResetEmail, createUserWithEmailAndPassword } from 'firebase/auth';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import type { UserProfile } from '../types';
import { newProfile } from '../utils/profile';
import { FIREBASE_AUTH, FIRESTORE_DB } from './firebase';

export async function createAccount(email: string, password: string): Promise<string> {
  const credential = await createUserWithEmailAndPassword(FIREBASE_AUTH, email, password);
  return credential.user.uid;
}

export async function writeAccountProfile(uid: string, profile: UserProfile): Promise<void> {
  await setDoc(doc(FIRESTORE_DB, 'users', uid), { profile }, { mergeFields: ['profile'] });
}

export async function registerAccount(email: string, password: string, profile: UserProfile): Promise<string> {
  const uid = await createAccount(email, password);
  await writeAccountProfile(uid, profile);
  return uid;
}
export async function saveLoginGender(uid: string, gender: UserProfile['gender']) {
  const ref = doc(FIRESTORE_DB, 'users', uid);
  const user = await getDoc(ref);
  if (!user.data()?.profile) return writeAccountProfile(uid, { ...newProfile('Sporcu'), gender });
  if (user.data()?.profile.gender !== gender)
    await setDoc(ref, { profile: { gender } }, { mergeFields: ['profile.gender'] });
}
export const resetPassword = (email: string) => sendPasswordResetEmail(FIREBASE_AUTH, email);
