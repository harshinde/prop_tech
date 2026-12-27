import { cert, getApps, initializeApp, applicationDefault, type App } from 'firebase-admin/app';
import { getAuth, type DecodedIdToken } from 'firebase-admin/auth';
import { getFirestore, type Firestore } from 'firebase-admin/firestore';
import type { NextRequest } from 'next/server';
import firebaseConfig from '../../firebase-applet-config.json';

const BOOTSTRAPPED_ADMIN_EMAIL = 'harshinde@gmail.com';

let cachedAdminApp: App | null = null;
let cachedFirestore: Firestore | null = null;

export function getAdminApp(): App {
  if (cachedAdminApp) return cachedAdminApp;
  if (getApps().length > 0) {
    cachedAdminApp = getApps()[0];
    return cachedAdminApp;
  }

  // On Cloud Run / Starter Tier, ADC is automatically provisioned via metadata server.
  // Optional service account JSON env var supported only if explicitly provided.
  const saJson = process.env.FIREBASE_SERVICE_ACCOUNT_JSON;
  cachedAdminApp = initializeApp({
    credential: saJson ? cert(JSON.parse(saJson)) : applicationDefault(),
    projectId: firebaseConfig.projectId,
  });

  return cachedAdminApp;
}

export function getAdminFirestore(): Firestore {
  if (cachedFirestore) return cachedFirestore;
  cachedFirestore = getFirestore(getAdminApp(), firebaseConfig.firestoreDatabaseId);
  return cachedFirestore;
}

export interface VerifiedCaller {
  uid: string;
  email: string | null;
  emailVerified: boolean;
  isAdmin: boolean;
  token: DecodedIdToken;
}

export async function verifyCaller(req: NextRequest): Promise<VerifiedCaller | null> {
  const authHeader = req.headers.get('authorization') || '';
  if (!authHeader.startsWith('Bearer ')) return null;
  const idToken = authHeader.slice(7).trim();
  if (!idToken) return null;

  try {
    const decoded = await getAuth(getAdminApp()).verifyIdToken(idToken);
    const email = decoded.email ?? null;
    const emailVerified = Boolean(decoded.email_verified);
    const isAdmin = emailVerified && email === BOOTSTRAPPED_ADMIN_EMAIL;
    return {
      uid: decoded.uid,
      email,
      emailVerified,
      isAdmin,
      token: decoded,
    };
  } catch (err) {
    console.warn('verifyIdToken failed:', err instanceof Error ? err.message : err);
    return null;
  }
}

export function isAuthorizedForProject(
  caller: VerifiedCaller,
  projectOwnerId?: string | null,
): boolean {
  if (caller.isAdmin) return true;
  if (projectOwnerId && caller.uid === projectOwnerId) return true;
  return false;
}
