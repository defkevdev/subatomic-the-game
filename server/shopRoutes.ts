import fs from 'fs';
import path from 'path';
import { Request, Response, Router } from 'express';
import { App, getApp, getApps, initializeApp } from 'firebase-admin/app';
import { Auth, getAuth } from 'firebase-admin/auth';
import { FieldValue, Firestore, getFirestore, Timestamp } from 'firebase-admin/firestore';

export const DAILY_QUANTA_COIN_AMOUNT = 5;
export const DAILY_QUANTA_COIN_COOLDOWN_MS = 24 * 60 * 60 * 1000;
const MAX_QUANTA_COINS = 100_000_000;
const USERS_COLLECTION = 'users';
const VALID_UID_RE = /^[a-zA-Z0-9_-]{1,128}$/;

const SHOP_ITEM_PRICES = Object.freeze({
  chaos_void: 33,
  quantum_sovereign_19: 30,
  quantum_aureole: 20,
} as const);

const CHRISTMAS_PACK_ITEM_IDS = [
  'christmas_santa_avatar',
  'christmas_candy_frame',
  'christmas_2027_title',
] as const;

type ShopItemId = keyof typeof SHOP_ITEM_PRICES;

const VALID_SHOP_ITEM_IDS = new Set<string>(Object.keys(SHOP_ITEM_PRICES));
const VALID_OWNED_ITEM_IDS = new Set<string>([
  ...VALID_SHOP_ITEM_IDS,
  ...CHRISTMAS_PACK_ITEM_IDS,
]);

interface FirebaseAppletConfig {
  projectId?: string;
  firestoreDatabaseId?: string;
}

class ShopHttpError extends Error {
  readonly status: number;
  readonly code: string;

  constructor(status: number, code: string, message: string) {
    super(message);
    this.name = 'ShopHttpError';
    this.status = status;
    this.code = code;
  }
}

interface AdminServices {
  app: App;
  auth: Auth;
  db: Firestore;
  projectId: string;
  databaseId: string;
}

let cachedAdmin: AdminServices | null = null;

function loadFirebaseAppletConfig(baseDir: string): FirebaseAppletConfig {
  const candidates = [
    path.resolve(baseDir, 'firebase-applet-config.json'),
    path.resolve(process.cwd(), 'firebase-applet-config.json'),
  ];
  for (const filePath of candidates) {
    if (fs.existsSync(filePath)) {
      const raw = fs.readFileSync(filePath, 'utf8');
      return JSON.parse(raw) as FirebaseAppletConfig;
    }
  }
  throw new ShopHttpError(
    500,
    'firebase-config-missing',
    'firebase-applet-config.json not found on server.'
  );
}

function getAdminServices(baseDir: string): AdminServices {
  if (cachedAdmin) return cachedAdmin;

  const config = loadFirebaseAppletConfig(baseDir);
  const projectId = (process.env.FIREBASE_PROJECT_ID || config.projectId || '').trim();
  const databaseId = (
    process.env.FIRESTORE_DATABASE_ID ||
    config.firestoreDatabaseId ||
    '(default)'
  ).trim();

  if (!projectId || projectId === 'remixed-project-id') {
    throw new ShopHttpError(
      500,
      'firebase-config-invalid',
      'Server Firebase projectId is missing or still a placeholder.'
    );
  }

  const app = getApps().length ? getApp() : initializeApp({ projectId });
  const auth = getAuth(app);
  const db = databaseId && databaseId !== '(default)'
    ? getFirestore(app, databaseId)
    : getFirestore(app);

  cachedAdmin = { app, auth, db, projectId, databaseId };
  return cachedAdmin;
}

function toSafeIntCoins(raw: unknown): number {
  if (typeof raw === 'number' && Number.isFinite(raw)) {
    return Math.max(0, Math.min(MAX_QUANTA_COINS, Math.floor(raw)));
  }
  return 0;
}

function sanitizeOwnedShopItems(raw: unknown): string[] {
  if (!Array.isArray(raw)) return [];
  const seen = new Set<string>();
  const out: string[] = [];
  for (const entry of raw) {
    if (typeof entry !== 'string') continue;
    if (!VALID_OWNED_ITEM_IDS.has(entry) || seen.has(entry)) continue;
    seen.add(entry);
    out.push(entry);
  }
  return out.slice(0, 10);
}

function parseTimestampMs(raw: unknown): number {
  if (raw instanceof Timestamp) {
    const ms = raw.toMillis();
    return Number.isFinite(ms) && ms > 0 ? Math.floor(ms) : 0;
  }
  if (raw && typeof raw === 'object') {
    const obj = raw as Record<string, unknown>;
    if (typeof obj.toMillis === 'function') {
      const ms = Number((obj.toMillis as () => number)());
      return Number.isFinite(ms) && ms > 0 ? Math.floor(ms) : 0;
    }
    const seconds = obj._seconds ?? obj.seconds;
    if (typeof seconds === 'number' && Number.isFinite(seconds) && seconds > 0) {
      return Math.floor(seconds * 1000);
    }
  }
  if (typeof raw === 'number' && Number.isFinite(raw) && raw > 0) {
    return Math.floor(raw);
  }
  return 0;
}

function extractBearerToken(req: Request): string {
  const header = req.headers.authorization;
  if (typeof header !== 'string') return '';
  const match = header.match(/^Bearer\s+(.+)$/i);
  return match ? match[1].trim() : '';
}

async function verifyCallerUid(req: Request, auth: Auth): Promise<string> {
  const idToken = extractBearerToken(req);
  if (!idToken) {
    throw new ShopHttpError(
      401,
      'unauthenticated',
      'Missing Authorization Bearer Firebase ID token.'
    );
  }

  try {
    const decoded = await auth.verifyIdToken(idToken);
    const uid = typeof decoded.uid === 'string' ? decoded.uid.trim() : '';
    if (!VALID_UID_RE.test(uid)) {
      throw new ShopHttpError(401, 'invalid-uid', 'Authenticated token contains an invalid UID.');
    }
    return uid;
  } catch (err: unknown) {
    if (err instanceof ShopHttpError) throw err;
    const rawCode =
      err && typeof err === 'object' && 'code' in err && typeof (err as { code?: unknown }).code === 'string'
        ? (err as { code: string }).code
        : 'auth/invalid-id-token';
    const rawMsg = err instanceof Error ? err.message : String(err);
    throw new ShopHttpError(401, rawCode, rawMsg || 'Invalid or expired Firebase ID token.');
  }
}

function normalizeServerError(err: unknown): { status: number; code: string; message: string } {
  if (err instanceof ShopHttpError) {
    return { status: err.status, code: err.code, message: err.message };
  }

  const rawCode =
    err && typeof err === 'object' && 'code' in err
      ? String((err as { code?: unknown }).code ?? '').trim()
      : '';
  const rawMessage = (err instanceof Error ? err.message : String(err)).replace(/\s+/g, ' ').trim();
  const upperMsg = rawMessage.toUpperCase();
  const lowerCode = rawCode.toLowerCase();

  if (
    rawCode === '7' ||
    lowerCode === 'permission-denied' ||
    lowerCode === 'permission_denied' ||
    upperMsg.includes('PERMISSION_DENIED') ||
    upperMsg.includes('MISSING OR INSUFFICIENT PERMISSIONS')
  ) {
    return {
      status: 403,
      code: 'permission-denied',
      message: rawMessage || 'Firestore Admin SDK permission denied (check roles/datastore.user IAM grant).',
    };
  }

  if (rawCode === '16' || lowerCode === 'unauthenticated' || lowerCode.startsWith('auth/')) {
    return {
      status: 401,
      code: rawCode || 'unauthenticated',
      message: rawMessage || 'Authentication failed.',
    };
  }

  if (rawCode === '5' || lowerCode === 'not-found' || lowerCode === 'not_found') {
    return {
      status: 404,
      code: 'profile-not-found',
      message: rawMessage || 'Researcher profile document not found.',
    };
  }

  if (rawCode === '8' || lowerCode === 'resource-exhausted' || lowerCode === 'resource_exhausted') {
    return {
      status: 429,
      code: 'resource-exhausted',
      message: rawMessage || 'Firestore quota exceeded.',
    };
  }

  if (rawCode === '14' || lowerCode === 'unavailable') {
    return {
      status: 503,
      code: 'unavailable',
      message: rawMessage || 'Firestore service temporarily unavailable.',
    };
  }

  if (rawCode === '10' || lowerCode === 'aborted') {
    return {
      status: 409,
      code: 'aborted',
      message: rawMessage || 'Transaction conflict. Please retry.',
    };
  }

  return {
    status: 500,
    code: rawCode || 'internal-error',
    message: rawMessage || 'Unexpected server error while processing shop transaction.',
  };
}

function sendErrorResponse(scope: string, res: Response, err: unknown): void {
  const normalized = normalizeServerError(err);
  console.error(`[ShopAPI:${scope}] HTTP ${normalized.status} (${normalized.code}): ${normalized.message}`);
  res.status(normalized.status).json({
    ok: false,
    status: normalized.status,
    code: normalized.code,
    message: normalized.message,
  });
}

export function createShopRouter(baseDir: string): Router {
  const router = Router();

  router.post('/claim-daily', async (req: Request, res: Response) => {
    try {
      const { auth, db } = getAdminServices(baseDir);
      const uid = await verifyCallerUid(req, auth);
      const docRef = db.collection(USERS_COLLECTION).doc(uid);

      const txResult = await db.runTransaction(async (tx) => {
        const snap = await tx.get(docRef);
        if (!snap.exists) {
          throw new ShopHttpError(
            404,
            'profile-not-found',
            'Researcher profile does not exist in Firestore.'
          );
        }

        const data = (snap.data() ?? {}) as Record<string, unknown>;
        const currentCoins = toSafeIntCoins(data.quantaCoins);
        const lastClaimMs = parseTimestampMs(data.lastDailyCoinClaimAt);
        const nowMs = Date.now();

        if (lastClaimMs > 0 && nowMs - lastClaimMs < DAILY_QUANTA_COIN_COOLDOWN_MS) {
          const remainingMs = Math.max(0, DAILY_QUANTA_COIN_COOLDOWN_MS - (nowMs - lastClaimMs));
          return {
            claimed: false,
            reason: 'cooldown' as const,
            quantaCoins: currentCoins,
            lastDailyCoinClaimAtMs: lastClaimMs,
            remainingMs,
          };
        }

        const nextCoins = Math.min(MAX_QUANTA_COINS, currentCoins + DAILY_QUANTA_COIN_AMOUNT);
        tx.update(docRef, {
          quantaCoins: nextCoins,
          lastDailyCoinClaimAt: FieldValue.serverTimestamp(),
          updatedAt: FieldValue.serverTimestamp(),
        });

        return {
          claimed: true,
          reason: 'claimed' as const,
          quantaCoins: nextCoins,
          lastDailyCoinClaimAtMs: nowMs,
          remainingMs: DAILY_QUANTA_COIN_COOLDOWN_MS,
        };
      });

      res.status(200).json({ ok: true, ...txResult });
    } catch (err: unknown) {
      sendErrorResponse('claim-daily', res, err);
    }
  });

  router.post('/claim-mystery', async (req: Request, res: Response) => {
    try {
      const { auth, db } = getAdminServices(baseDir);
      const uid = await verifyCallerUid(req, auth);
      const docRef = db.collection(USERS_COLLECTION).doc(uid);

      const txResult = await db.runTransaction(async (tx) => {
        const snap = await tx.get(docRef);
        if (!snap.exists) {
          throw new ShopHttpError(
            404,
            'profile-not-found',
            'Researcher profile does not exist in Firestore.'
          );
        }

        const data = (snap.data() ?? {}) as Record<string, unknown>;
        if (data.mysteryRewardClaimed === true) {
          return {
            claimed: false,
            alreadyClaimed: true,
            mysteryRewardClaimed: true,
          };
        }

        tx.update(docRef, {
          mysteryRewardClaimed: true,
          updatedAt: FieldValue.serverTimestamp(),
        });

        return {
          claimed: true,
          alreadyClaimed: false,
          mysteryRewardClaimed: true,
        };
      });

      res.status(200).json({ ok: true, ...txResult });
    } catch (err: unknown) {
      sendErrorResponse('claim-mystery', res, err);
    }
  });

  router.post('/claim-christmas', async (req: Request, res: Response) => {
    try {
      const { auth, db } = getAdminServices(baseDir);
      const uid = await verifyCallerUid(req, auth);
      const docRef = db.collection(USERS_COLLECTION).doc(uid);

      const txResult = await db.runTransaction(async (tx) => {
        const snap = await tx.get(docRef);
        if (!snap.exists) {
          throw new ShopHttpError(
            404,
            'profile-not-found',
            'Researcher profile does not exist in Firestore.'
          );
        }

        const data = (snap.data() ?? {}) as Record<string, unknown>;
        const currentCoins = toSafeIntCoins(data.quantaCoins);
        const currentOwned = sanitizeOwnedShopItems(data.ownedShopItems);
        const alreadyHasAll = CHRISTMAS_PACK_ITEM_IDS.every((id) =>
          currentOwned.includes(id)
        );

        if (alreadyHasAll) {
          return {
            claimed: false,
            alreadyClaimed: true,
            christmasPackClaimed: true,
            ownedShopItems: currentOwned,
            quantaCoins: currentCoins,
          };
        }

        const nextOwned = Array.from(
          new Set([...currentOwned, ...CHRISTMAS_PACK_ITEM_IDS])
        ).slice(0, 10);

        tx.update(docRef, {
          ownedShopItems: nextOwned,
          updatedAt: FieldValue.serverTimestamp(),
        });

        return {
          claimed: true,
          alreadyClaimed: false,
          christmasPackClaimed: true,
          ownedShopItems: nextOwned,
          quantaCoins: currentCoins,
        };
      });

      res.status(200).json({ ok: true, ...txResult });
    } catch (err: unknown) {
      sendErrorResponse('claim-christmas', res, err);
    }
  });

  router.post('/purchase', async (req: Request, res: Response) => {
    try {
      const rawItemId = (req.body as { itemId?: unknown } | undefined)?.itemId;
      if (typeof rawItemId !== 'string' || !VALID_SHOP_ITEM_IDS.has(rawItemId)) {
        throw new ShopHttpError(400, 'invalid-item', 'Invalid shop itemId requested.');
      }
      const itemId = rawItemId as ShopItemId;
      const price = SHOP_ITEM_PRICES[itemId];

      const { auth, db } = getAdminServices(baseDir);
      const uid = await verifyCallerUid(req, auth);
      const docRef = db.collection(USERS_COLLECTION).doc(uid);

      const txResult = await db.runTransaction(async (tx) => {
        const snap = await tx.get(docRef);
        if (!snap.exists) {
          throw new ShopHttpError(
            404,
            'profile-not-found',
            'Researcher profile does not exist in Firestore.'
          );
        }

        const data = (snap.data() ?? {}) as Record<string, unknown>;
        const currentCoins = toSafeIntCoins(data.quantaCoins);
        const currentOwned = sanitizeOwnedShopItems(data.ownedShopItems);

        if (currentOwned.includes(itemId)) {
          return {
            purchased: false,
            reason: 'already_owned' as const,
            quantaCoins: currentCoins,
            ownedShopItems: currentOwned,
          };
        }

        if (currentCoins < price) {
          return {
            purchased: false,
            reason: 'insufficient_coins' as const,
            quantaCoins: currentCoins,
            ownedShopItems: currentOwned,
          };
        }

        const nextCoins = Math.max(0, currentCoins - price);
        const nextOwned = [...currentOwned, itemId].slice(0, 10);

        tx.update(docRef, {
          quantaCoins: nextCoins,
          ownedShopItems: nextOwned,
          updatedAt: FieldValue.serverTimestamp(),
        });

        return {
          purchased: true,
          reason: 'purchased' as const,
          quantaCoins: nextCoins,
          ownedShopItems: nextOwned,
        };
      });

      res.status(200).json({ ok: true, ...txResult });
    } catch (err: unknown) {
      sendErrorResponse('purchase', res, err);
    }
  });

  return router;
}
