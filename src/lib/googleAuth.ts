import { initializeApp, getApps, getApp } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  onAuthStateChanged,
  signInWithPopup,
  type User,
} from 'firebase/auth';
import firebaseConfig from '../../firebase-applet-config.json';

export const SHEETS_SCOPE = 'https://www.googleapis.com/auth/spreadsheets';
export const SHEETS_SCOPES = [SHEETS_SCOPE];

const app = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);
const auth = getAuth(app);

let isSigningIn = false;
// Strictly in-memory token cache — never stored in localStorage/sessionStorage
let cachedAccessToken: string | null = null;

export class InsufficientScopeError extends Error {
  constructor(
    message = 'Google Sheets permission was not granted. Please click Sign in with Google again and check the Google Sheets access box on the permission screen.'
  ) {
    super(message);
    this.name = 'InsufficientScopeError';
  }
}

function buildSheetsProvider(forceConsent: boolean): GoogleAuthProvider {
  const provider = new GoogleAuthProvider();
  for (const scope of SHEETS_SCOPES) {
    provider.addScope(scope);
  }
  provider.setCustomParameters({
    prompt: forceConsent ? 'consent select_account' : 'select_account',
    include_granted_scopes: 'true',
  });
  return provider;
}

async function verifyTokenHasSheetsScope(accessToken: string): Promise<boolean> {
  try {
    const res = await fetch(
      `https://oauth2.googleapis.com/tokeninfo?access_token=${encodeURIComponent(
        accessToken
      )}`
    );
    if (!res.ok) {
      // If tokeninfo itself fails unexpectedly, let the Sheets API verify
      return true;
    }
    const info = await res.json();
    const granted = typeof info?.scope === 'string' ? info.scope : '';
    const scopes = granted.split(/\s+/).filter(Boolean);
    return scopes.includes(SHEETS_SCOPE);
  } catch {
    // Do not block sign-in on transient network/CORS check failure
    return true;
  }
}

export const initAuth = (
  onAuthSuccess: (user: User, token: string) => void,
  onNeedsAuth: (user: User | null) => void
) => {
  return onAuthStateChanged(auth, (user: User | null) => {
    if (user) {
      if (cachedAccessToken) {
        onAuthSuccess(user, cachedAccessToken);
      } else if (!isSigningIn) {
        cachedAccessToken = null;
        onNeedsAuth(user);
      }
    } else {
      cachedAccessToken = null;
      onNeedsAuth(null);
    }
  });
};

export const googleSignIn = async (
  forceConsent = true
): Promise<{
  user: User;
  accessToken: string;
}> => {
  try {
    isSigningIn = true;
    const provider = buildSheetsProvider(forceConsent);
    const result = await signInWithPopup(auth, provider);
    const credential = GoogleAuthProvider.credentialFromResult(result);
    if (!credential?.accessToken) {
      throw new Error('Could not obtain a Google Sheets access token.');
    }

    const hasSheetsScope = await verifyTokenHasSheetsScope(credential.accessToken);
    if (!hasSheetsScope) {
      cachedAccessToken = null;
      await auth.signOut();
      throw new InsufficientScopeError();
    }

    cachedAccessToken = credential.accessToken;
    return { user: result.user, accessToken: cachedAccessToken };
  } finally {
    isSigningIn = false;
  }
};

export const clearAccessToken = () => {
  cachedAccessToken = null;
};

export const getAccessToken = (): string | null => {
  return cachedAccessToken;
};

export const googleSignOut = async () => {
  await auth.signOut();
  cachedAccessToken = null;
};
