import { FieldValue } from "firebase-admin/firestore";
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

export async function syncDocumentToFirestore(
  collection: keyof typeof FIRESTORE_COLLECTIONS,
  docId: string,
  data: Record<string, unknown>
): Promise<boolean> {
  const admin = getFirebaseAdmin();
  if (!admin) return false;

  try {
    await admin.db
      .collection(FIRESTORE_COLLECTIONS[collection])
      .doc(docId)
      .set(
        {
          ...data,
          updatedAt: FieldValue.serverTimestamp(),
        },
        { merge: true }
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
  const admin = getFirebaseAdmin();
  if (!admin) return false;

  try {
    await admin.db
      .collection(FIRESTORE_COLLECTIONS[collection])
      .doc(docId)
      .delete();
    return true;
  } catch (err) {
    console.error(`Firestore delete warning (${collection}/${docId}):`, err);
    return false;
  }
}
