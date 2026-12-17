import { initializeApp, getApps, getApp, type FirebaseApp, type FirebaseOptions } from 'firebase/app';
import { getFirestore, type Firestore } from 'firebase/firestore';
import { getAnalytics, isSupported, type Analytics } from 'firebase/analytics';
import type { FirebaseProjectSummary } from '../types/common.types';

function readRequiredEnv(key: keyof ImportMetaEnv): string {
  const value = import.meta.env[key];
  if (!value || value.trim().length === 0) {
    throw new Error(`Falta la variable de entorno obligatoria: ${key}`);
  }
  return value.trim();
}

export const firebaseConfig: FirebaseOptions = {
  apiKey: readRequiredEnv('VITE_FIREBASE_API_KEY'),
  authDomain: readRequiredEnv('VITE_FIREBASE_AUTH_DOMAIN'),
  projectId: readRequiredEnv('VITE_FIREBASE_PROJECT_ID'),
  storageBucket: readRequiredEnv('VITE_FIREBASE_STORAGE_BUCKET'),
  messagingSenderId: readRequiredEnv('VITE_FIREBASE_MESSAGING_SENDER_ID'),
  appId: readRequiredEnv('VITE_FIREBASE_APP_ID'),
  measurementId: readRequiredEnv('VITE_FIREBASE_MEASUREMENT_ID'),
};

export const firebaseApp: FirebaseApp =
  getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);

export const db: Firestore = getFirestore(firebaseApp);

let analyticsInstance: Analytics | null = null;
let analyticsInitialized = false;

export async function initializeAnalyticsSafely(): Promise<Analytics | null> {
  if (analyticsInitialized) {
    return analyticsInstance;
  }
  analyticsInitialized = true;

  if (typeof window === 'undefined') {
    return null;
  }

  try {
    const supported = await isSupported();
    if (supported) {
      analyticsInstance = getAnalytics(firebaseApp);
      return analyticsInstance;
    }
  } catch {
    analyticsInstance = null;
  }
  return null;
}

export function getFirebaseProjectSummary(analyticsEnabled: boolean): FirebaseProjectSummary {
  return {
    projectId: firebaseConfig.projectId ?? 'holamundofiredocker',
    authDomain: firebaseConfig.authDomain ?? '',
    measurementId: firebaseConfig.measurementId ?? '',
    analyticsEnabled,
  };
}
