import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
} from 'firebase/firestore';
import { auth, db, handleFirestoreError, isVerifiedAdminUser, OperationType } from '../firebase';

export type FeedbackKind = 'suggestion' | 'bug';
export type FeedbackIssueCategory = 'ai_judge' | 'question_data' | 'system_bug' | 'suggestion';
export type FeedbackStatus = 'open' | 'resolved';
export type DonationStatus = 'pending' | 'verified' | 'rejected';

export interface FeedbackReportDoc {
  id: string;
  kind: FeedbackKind;
  senderName: string;
  message: string;
  status: FeedbackStatus;
  createdAtMs: number;
}

export interface DonationRecordDoc {
  id: string;
  donorName: string;
  amountThb: number;
  transferRef: string;
  note: string;
  status: DonationStatus;
  createdAtMs: number;
}

const FEEDBACK_COLLECTION = 'feedback_reports';
const DONATIONS_COLLECTION = 'donations';

function toMillis(val: unknown): number {
  if (val instanceof Timestamp) return val.toMillis();
  return Date.now();
}

const CATEGORY_TAG_MAP: Record<FeedbackIssueCategory, string> = {
  ai_judge: '[AI_JUDGE]',
  question_data: '[QUESTION_DATA]',
  system_bug: '[SYSTEM_BUG]',
  suggestion: '[SUGGESTION]',
};

export async function submitFeedbackReport(params: {
  kind: FeedbackKind;
  issueCategory?: FeedbackIssueCategory;
  senderName: string;
  message: string;
  contextSummary?: string;
}): Promise<string> {
  const safeSender = (params.senderName.trim() || 'Anonymous').slice(0, 60);
  const rawBody = params.message.trim();
  if (rawBody.length < 2) {
    throw new Error('Message must be at least 2 characters.');
  }

  const tag = params.issueCategory ? CATEGORY_TAG_MAP[params.issueCategory] : '';
  const cleanCtx = params.contextSummary?.trim() ? `\n[CTX] ${params.contextSummary.trim()}` : '';
  const combined = `${tag ? `${tag} ` : ''}${rawBody}${cleanCtx}`.slice(0, 1000);

  const ref = doc(collection(db, FEEDBACK_COLLECTION));
  try {
    await setDoc(ref, {
      kind: params.kind,
      senderName: safeSender,
      message: combined,
      status: 'open',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return ref.id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `${FEEDBACK_COLLECTION}/${ref.id}`);
  }
}

export async function submitDonationRecord(params: {
  donorName: string;
  amountThb: number;
  transferRef: string;
  note: string;
}): Promise<string> {
  const safeDonor = (params.donorName.trim() || 'Supporter').slice(0, 60);
  const safeRef = params.transferRef.trim().slice(0, 60);
  const safeNote = params.note.trim().slice(0, 400);
  const safeAmount = Number(params.amountThb);

  if (!Number.isFinite(safeAmount) || safeAmount <= 0 || safeAmount > 1000000) {
    throw new Error('Donation amount must be between 1 and 1,000,000 THB.');
  }

  const ref = doc(collection(db, DONATIONS_COLLECTION));
  try {
    await setDoc(ref, {
      donorName: safeDonor,
      amountThb: Math.round(safeAmount * 100) / 100,
      transferRef: safeRef,
      note: safeNote,
      status: 'pending',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return ref.id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `${DONATIONS_COLLECTION}/${ref.id}`);
  }
}

export async function fetchAdminFeedbackReports(maxRows = 100): Promise<FeedbackReportDoc[]> {
  if (!isVerifiedAdminUser(auth.currentUser)) return [];
  try {
    const q = query(
      collection(db, FEEDBACK_COLLECTION),
      orderBy('createdAt', 'desc'),
      limit(maxRows)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        kind: data.kind === 'bug' ? 'bug' : 'suggestion',
        senderName: String(data.senderName ?? 'Anonymous'),
        message: String(data.message ?? ''),
        status: data.status === 'resolved' ? 'resolved' : 'open',
        createdAtMs: toMillis(data.createdAt),
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, FEEDBACK_COLLECTION);
  }
}

export async function fetchAdminDonations(maxRows = 100): Promise<DonationRecordDoc[]> {
  if (!isVerifiedAdminUser(auth.currentUser)) return [];
  try {
    const q = query(
      collection(db, DONATIONS_COLLECTION),
      orderBy('createdAt', 'desc'),
      limit(maxRows)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        donorName: String(data.donorName ?? 'Supporter'),
        amountThb: Number(data.amountThb ?? 0),
        transferRef: String(data.transferRef ?? ''),
        note: String(data.note ?? ''),
        status:
          data.status === 'verified'
            ? 'verified'
            : data.status === 'rejected'
            ? 'rejected'
            : 'pending',
        createdAtMs: toMillis(data.createdAt),
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, DONATIONS_COLLECTION);
  }
}

export async function updateFeedbackStatus(
  reportId: string,
  status: FeedbackStatus
): Promise<void> {
  if (!isVerifiedAdminUser(auth.currentUser)) return;
  try {
    await updateDoc(doc(db, FEEDBACK_COLLECTION, reportId), {
      status,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `${FEEDBACK_COLLECTION}/${reportId}`);
  }
}

export async function updateDonationStatus(
  donationId: string,
  status: DonationStatus
): Promise<void> {
  if (!isVerifiedAdminUser(auth.currentUser)) return;
  try {
    await updateDoc(doc(db, DONATIONS_COLLECTION, donationId), {
      status,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `${DONATIONS_COLLECTION}/${donationId}`);
  }
}

export async function deleteFeedbackReport(reportId: string): Promise<void> {
  if (!isVerifiedAdminUser(auth.currentUser)) return;
  try {
    await deleteDoc(doc(db, FEEDBACK_COLLECTION, reportId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `${FEEDBACK_COLLECTION}/${reportId}`);
  }
}

export async function deleteDonationRecord(donationId: string): Promise<void> {
  if (!isVerifiedAdminUser(auth.currentUser)) return;
  try {
    await deleteDoc(doc(db, DONATIONS_COLLECTION, donationId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `${DONATIONS_COLLECTION}/${donationId}`);
  }
}

const VISITS_COLLECTION = 'game_visits';
const USERS_COLLECTION = 'users';

export interface UserAccountAdminDoc {
  uid: string;
  displayName: string;
  level: number;
  xp: number;
  totalRuns: number;
  bestClassicExponent: number;
  bestEndlessExponent: number;
  createdAtMs: number;
  updatedAtMs: number;
}

export interface GameTelemetryStats {
  totalPlays: number;
  uniquePlayers: number;
  registeredAccountsCount: number;
  usersList: UserAccountAdminDoc[];
}

export async function recordGameVisit(uid?: string | null): Promise<void> {
  try {
    const VISIT_KEY = 'subatomic_last_visit_recorded';
    const now = Date.now();
    const lastRecorded = Number(localStorage.getItem(VISIT_KEY) || 0);
    if (now - lastRecorded < 10 * 60 * 1000) {
      return;
    }
    localStorage.setItem(VISIT_KEY, String(now));

    let visitorId = localStorage.getItem('subatomic_visitor_id');
    if (!visitorId) {
      visitorId = 'v_' + Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);
      localStorage.setItem('subatomic_visitor_id', visitorId);
    }

    const ref = doc(collection(db, VISITS_COLLECTION));
    await setDoc(ref, {
      visitorId,
      userId: uid || null,
      createdAt: serverTimestamp(),
    });
  } catch (err) {
    console.warn('Failed to record game visit:', err);
  }
}

export async function fetchAdminGameTelemetry(): Promise<GameTelemetryStats> {
  if (!isVerifiedAdminUser(auth.currentUser)) {
    return { totalPlays: 0, uniquePlayers: 0, registeredAccountsCount: 0, usersList: [] };
  }
  try {
    const [visitsSnap, usersSnap] = await Promise.all([
      getDocs(collection(db, VISITS_COLLECTION)),
      getDocs(collection(db, USERS_COLLECTION)),
    ]);

    const totalPlays = visitsSnap.size;
    const uniqueVisitorSet = new Set<string>();
    visitsSnap.docs.forEach((d) => {
      const data = d.data();
      if (data.visitorId) uniqueVisitorSet.add(String(data.visitorId));
      if (data.userId) uniqueVisitorSet.add(String(data.userId));
    });

    const usersList: UserAccountAdminDoc[] = usersSnap.docs.map((d) => {
      const data = d.data();
      const stats = (data.stats && typeof data.stats === 'object' ? data.stats : {}) as Record<string, unknown>;
      return {
        uid: d.id,
        displayName: String(data.displayName ?? 'Quantum Researcher'),
        level: Number(data.level ?? 1),
        xp: Number(data.xp ?? 0),
        totalRuns: Number(stats.totalRuns ?? 0),
        bestClassicExponent: Number(stats.bestClassicExponent ?? 0),
        bestEndlessExponent: Number(stats.bestEndlessExponent ?? 0),
        createdAtMs: toMillis(data.createdAt),
        updatedAtMs: toMillis(data.updatedAt),
      };
    });

    usersList.sort((a, b) => b.createdAtMs - a.createdAtMs);

    return {
      totalPlays,
      uniquePlayers: Math.max(uniqueVisitorSet.size, usersSnap.size),
      registeredAccountsCount: usersSnap.size,
      usersList,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, VISITS_COLLECTION);
  }
}
