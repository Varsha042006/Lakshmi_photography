import { getFirebaseAdmin } from "./firebase-admin";

export const FIRESTORE_COLLECTIONS = {
  users: "users",
  gallery: "gallery",
  services: "services",
  enquiries: "enquiries",
  payments: "payments",
  reviews: "reviews",
  settings: "settings",
} as const;

const FIRESTORE_SYNC_TIMEOUT_MS = 2500;

async function withTimeout<T>(promise: Promise<T>, ms: number): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    return await Promise.race([
      promise,
      new Promise<never>((_resolve, reject) => {
        timer = setTimeout(
          () => reject(new Error(`Firestore sync timed out after ${ms}ms`)),
          ms
        );
      }),
    ]);
  } finally {
    if (timer) clearTimeout(timer);
  }
}

export async function syncDocumentToFirestore(
  collection: keyof typeof FIRESTORE_COLLECTIONS,
  docId: string,
  data: Record<string, unknown>
): Promise<boolean> {
  try {
    const admin = await getFirebaseAdmin();
    if (!admin) return false;

    const { FieldValue } = await import("firebase-admin/firestore");

    await withTimeout(
      admin.db
        .collection(FIRESTORE_COLLECTIONS[collection])
        .doc(docId)
        .set(
          {
            ...data,
            updatedAt: FieldValue.serverTimestamp(),
          },
          { merge: true }
        ),
      FIRESTORE_SYNC_TIMEOUT_MS
    );
    return true;
  } catch (err) {
    console.error(`Firestore sync warning (${collection}/${docId}):`, err);
    return false;
  }
}

export async function deleteDocumentFromFirestore(
  collection: keyof typeof FIRESTORE_COLLECTIONS,
  docId: string
): Promise<boolean> {
  try {
    const admin = await getFirebaseAdmin();
    if (!admin) return false;

    await withTimeout(
      admin.db
        .collection(FIRESTORE_COLLECTIONS[collection])
        .doc(docId)
        .delete(),
      FIRESTORE_SYNC_TIMEOUT_MS
    );
    return true;
  } catch (err) {
    console.error(`Firestore delete warning (${collection}/${docId}):`, err);
    return false;
  }
}
