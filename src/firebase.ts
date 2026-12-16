import { initializeApp } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signOut,
  User,
  UserCredential,
} from 'firebase/auth';
import { doc, getDocFromServer, getFirestore } from 'firebase/firestore';
import firebaseConfig from '../firebase-applet-config.json';
import { Language } from './types/game';

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);

export const ADMIN_EMAIL = 'paekevinlee@gmail.com';

const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: 'select_account' });

const IN_APP_BROWSER_RE =
  /FBAN|FBAV|FB_IAB|FBIOS|FB4A|Messenger|Orca-Android|Instagram|Line\/|LIFF|MicroMessenger|BytedanceWebview|TikTok|Barcelona|Snapchat|; wv\)/i;

export class InAppBrowserAuthError extends Error {
  readonly code = 'auth/in-app-browser';

  constructor() {
    super('In-app browser does not support Google Sign-In');
    this.name = 'InAppBrowserAuthError';
  }
}

export interface AuthFailureNotice {
  kind: 'in_app_browser' | 'error';
  code?: string;
  message?: string;
}

export function isInAppBrowser(userAgent?: string): boolean {
  const ua =
    userAgent ?? (typeof navigator !== 'undefined' ? navigator.userAgent || '' : '');
  return IN_APP_BROWSER_RE.test(ua);
}

export function getFirebaseAuthErrorCode(err: unknown): string | null {
  if (err && typeof err === 'object' && 'code' in err) {
    const code = (err as { code?: unknown }).code;
    if (typeof code === 'string' && code.trim().length > 0) {
      return code.trim();
    }
  }
  if (err instanceof Error && err.message) {
    const match = err.message.match(/auth\/[a-z0-9-]+/i);
    if (match) {
      return match[0].toLowerCase();
    }
  }
  return null;
}

export function getFirebaseAuthErrorMessage(err: unknown): string {
  let raw = '';
  if (err && typeof err === 'object' && 'message' in err) {
    const msg = (err as { message?: unknown }).message;
    if (typeof msg === 'string') {
      raw = msg;
    }
  } else if (err instanceof Error) {
    raw = err.message;
  } else if (typeof err === 'string') {
    raw = err;
  } else if (err != null) {
    try {
      raw = JSON.stringify(err);
    } catch {
      raw = String(err);
    }
  }

  const normalized = raw.replace(/\s+/g, ' ').trim();
  if (!normalized) return 'Unexpected authentication error';
  return normalized.length > 140 ? `${normalized.slice(0, 137)}...` : normalized;
}

export function parseAuthFailure(err: unknown): AuthFailureNotice | null {
  if (err instanceof InAppBrowserAuthError) {
    return { kind: 'in_app_browser', code: err.code, message: err.message };
  }
  const code = getFirebaseAuthErrorCode(err);
  if (code === 'auth/in-app-browser') {
    return { kind: 'in_app_browser', code };
  }
  if (code === 'auth/popup-closed-by-user') {
    return null;
  }
  const resolvedCode =
    code ||
    (err instanceof Error && err.name && err.name !== 'Error' ? err.name : 'auth/error');
  return {
    kind: 'error',
    code: resolvedCode,
    message: getFirebaseAuthErrorMessage(err),
  };
}

export function getAuthFailureMessage(
  notice: AuthFailureNotice,
  language: Language
): string {
  if (notice.kind === 'in_app_browser') {
    if (language === 'th') {
      return 'เบราว์เซอร์ในแอปไม่รองรับการล็อกอิน Google กรุณากดเมนู ⋮ หรือแชร์ แล้วเลือกเปิดใน Safari หรือ Chrome';
    }
    if (language === 'zh') {
      return '应用内浏览器不支持 Google 登录，请点击菜单 ⋮ 或分享按钮，选择在 Safari 或 Chrome 中打开。';
    }
    return 'In-app browsers do not support Google Sign-In. Tap menu ⋮ or Share and choose Open in Safari or Chrome.';
  }
  const code = notice.code || 'auth/error';
  const detail = notice.message?.trim();
  if (language === 'th') {
    return detail ? `เข้าสู่ระบบไม่สำเร็จ (${code}): ${detail}` : `เข้าสู่ระบบไม่สำเร็จ (${code})`;
  }
  if (language === 'zh') {
    return detail ? `登录失败 (${code}): ${detail}` : `登录失败 (${code})`;
  }
  return detail ? `Sign-in failed (${code}): ${detail}` : `Sign-in failed (${code})`;
}

export function isVerifiedAdminUser(user: User | null): boolean {
  return Boolean(user && user.emailVerified && user.email?.toLowerCase() === ADMIN_EMAIL);
}

export async function signInWithGoogle(): Promise<UserCredential> {
  if (isInAppBrowser()) {
    throw new InAppBrowserAuthError();
  }
  return await signInWithPopup(auth, googleProvider);
}

export async function signOutGoogle() {
  return signOut(auth);
}

export const signInAdminWithGoogle = signInWithGoogle;
export const signOutAdmin = signOutGoogle;

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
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
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

async function testConnection() {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration.');
    }
  }
}

void testConnection();
