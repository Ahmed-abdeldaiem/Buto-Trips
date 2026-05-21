import { initializeApp, type FirebaseOptions } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore, doc, getDocFromServer } from 'firebase/firestore';

function readFirebaseOptions(): { app: FirebaseOptions; firestoreDatabaseId: string } {
  const env = import.meta.env;

  const apiKey = env.VITE_FIREBASE_API_KEY;
  const projectId = env.VITE_FIREBASE_PROJECT_ID;

  if (!apiKey || !projectId) {
    throw new Error(
      'Firebase غير مهيأ: انسخ القيم من Firebase Console إلى ملف .env.local كمتغيرات VITE_FIREBASE_* (راجع .env.example و firebase-applet-config.example.json).'
    );
  }

  if (
    !env.VITE_FIREBASE_AUTH_DOMAIN ||
    !env.VITE_FIREBASE_APP_ID ||
    !env.VITE_FIREBASE_MESSAGING_SENDER_ID ||
    !env.VITE_FIREBASE_STORAGE_BUCKET
  ) {
    throw new Error(
      'إعداد Firebase ناقص: تأكد من ملء VITE_FIREBASE_AUTH_DOMAIN و VITE_FIREBASE_APP_ID و VITE_FIREBASE_MESSAGING_SENDER_ID و VITE_FIREBASE_STORAGE_BUCKET في .env.local'
    );
  }

  const app: FirebaseOptions = {
    apiKey,
    authDomain: env.VITE_FIREBASE_AUTH_DOMAIN,
    projectId,
    storageBucket: env.VITE_FIREBASE_STORAGE_BUCKET,
    messagingSenderId: env.VITE_FIREBASE_MESSAGING_SENDER_ID,
    appId: env.VITE_FIREBASE_APP_ID,
    measurementId: env.VITE_FIREBASE_MEASUREMENT_ID || undefined,
  };

  const firestoreDatabaseId = env.VITE_FIREBASE_FIRESTORE_DATABASE_ID;
  if (!firestoreDatabaseId) {
    throw new Error('اضبط VITE_FIREBASE_FIRESTORE_DATABASE_ID في .env.local (مثلاً (default) أو معرف القاعدة المسمّاة).');
  }

  return { app, firestoreDatabaseId };
}

const { app: firebaseAppOptions, firestoreDatabaseId } = readFirebaseOptions();

const app = initializeApp(firebaseAppOptions);
export const db = getFirestore(app, firestoreDatabaseId);
export const auth = getAuth(app);

// Connectivity check
async function testConnection() {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error: any) {
    if (error.message?.includes('offline')) {
      console.error("Please check your Firebase configuration.");
    }
  }
}
testConnection();

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  }
}

export function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null) {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo: auth.currentUser?.providerData?.map(provider => ({
        providerId: provider.providerId,
        email: provider.email,
      })) || []
    },
    operationType,
    path
  }
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}
