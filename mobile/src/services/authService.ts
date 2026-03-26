import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  updateProfile,
  User,
} from 'firebase/auth';
import { doc, getDoc, serverTimestamp, setDoc, updateDoc } from 'firebase/firestore';
import { auth, db } from './firebase';
import { UserProfile } from '../types/models';

export const isUriEmail = (email: string): boolean => /@uri\.edu$/i.test(email.trim());

export async function signInWithEmail(email: string, password: string): Promise<User> {
  if (!isUriEmail(email)) {
    throw new Error('Only @uri.edu emails are allowed.');
  }

  const credential = await signInWithEmailAndPassword(auth, email.trim(), password);
  return credential.user;
}

export async function signUpWithEmail(
  name: string,
  email: string,
  password: string,
): Promise<User> {
  if (!isUriEmail(email)) {
    throw new Error('Only @uri.edu emails are allowed.');
  }

  const credential = await createUserWithEmailAndPassword(auth, email.trim(), password);
  await updateProfile(credential.user, { displayName: name.trim() });

  await setDoc(doc(db, 'users', credential.user.uid), {
    id: credential.user.uid,
    email: credential.user.email,
    displayName: name.trim(),
    bio: '',
    photoURL: '',
    ratingAverage: 0,
    ratingCount: 0,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  } as UserProfile);

  return credential.user;
}

export async function loadUserProfile(uid: string): Promise<UserProfile | null> {
  const snap = await getDoc(doc(db, 'users', uid));
  if (!snap.exists()) {
    return null;
  }

  return snap.data() as UserProfile;
}

export async function ensureUserProfile(user: User): Promise<UserProfile> {
  const existing = await loadUserProfile(user.uid);
  if (existing) {
    return existing;
  }

  const fallbackName = user.displayName || user.email?.split('@')[0] || 'URI Student';

  const profile: UserProfile = {
    id: user.uid,
    email: user.email || '',
    displayName: fallbackName,
    bio: '',
    photoURL: user.photoURL || '',
    ratingAverage: 0,
    ratingCount: 0,
  };

  await setDoc(doc(db, 'users', user.uid), {
    ...profile,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });

  return profile;
}

export async function updateMyProfile(uid: string, updates: Partial<UserProfile>) {
  await updateDoc(doc(db, 'users', uid), {
    ...updates,
    updatedAt: serverTimestamp(),
  });
}

export async function signOutCurrentUser() {
  await signOut(auth);
}
