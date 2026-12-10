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

export async function submitFeedbackReport(params: {
  kind: FeedbackKind;
  senderName: string;
  message: string;
}): Promise<string> {
  const safeSender = (params.senderName.trim() || 'Anonymous').slice(0, 60);
  const safeMessage = params.message.trim().slice(0, 1000);
  if (safeMessage.length < 2) {
    throw new Error('Message must be at least 2 characters.');
  }

  const ref = doc(collection(db, FEEDBACK_COLLECTION));
  try {
    await setDoc(ref, {
      kind: params.kind,
      senderName: safeSender,
      message: safeMessage,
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
