import { mkdir, unlink, writeFile } from "fs/promises";
import path from "path";
import crypto from "crypto";
import { getFirebaseAdmin } from "./firebase-admin";

export const ALLOWED_IMAGE_MIME_TYPES = [
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/webp",
];

export const MAX_IMAGE_SIZE_BYTES = 8 * 1024 * 1024; // 8 MB

export async function uploadImageAsset(
  file: File,
  folder = "gallery"
): Promise<{ imageUrl: string; storagePath: string; provider: "firebase" | "local" }> {
  if (!ALLOWED_IMAGE_MIME_TYPES.includes(file.type)) {
    throw new Error(
      "Unsupported file type. Please upload JPEG, PNG, or WebP images only."
    );
  }

  if (file.size > MAX_IMAGE_SIZE_BYTES) {
    throw new Error("Image file size exceeds the 8MB maximum limit.");
  }

  const ext =
    file.type === "image/png"
      ? "png"
      : file.type === "image/webp"
      ? "webp"
      : "jpg";

  const safeFolder = folder.replace(/[^a-z0-9_-]/gi, "");
  const uniqueName = `${Date.now()}-${crypto.randomBytes(6).toString("hex")}.${ext}`;
  const storagePath = `${safeFolder}/${uniqueName}`;
  const arrayBuffer = await file.arrayBuffer();
  const buffer = Buffer.from(arrayBuffer);

  // Use Firebase Storage if Admin SDK & bucket are configured
  const admin = await getFirebaseAdmin();
  const bucketName =
    process.env.FIREBASE_STORAGE_BUCKET ||
    process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET;

  if (admin && bucketName) {
    try {
      const bucket = admin.storage.bucket(bucketName);
      const bucketFile = bucket.file(storagePath);
      await bucketFile.save(buffer, {
        metadata: {
          contentType: file.type,
          cacheControl: "public, max-age=31536000",
        },
      });
      await bucketFile.makePublic();
      const imageUrl = `https://storage.googleapis.com/${bucketName}/${storagePath}`;
      return { imageUrl, storagePath, provider: "firebase" };
    } catch (err) {
      console.error("Firebase Storage upload error, falling back to local:", err);
    }
  }

  // Safe local upload storage fallback for preview / self-hosted runtime
  const uploadDir = path.join(process.cwd(), "public", "uploads", safeFolder);
  await mkdir(uploadDir, { recursive: true });
  const targetFile = path.join(uploadDir, uniqueName);
  await writeFile(targetFile, buffer);

  return {
    imageUrl: `/uploads/${safeFolder}/${uniqueName}`,
    storagePath: `public/uploads/${safeFolder}/${uniqueName}`,
    provider: "local",
  };
}

export async function deleteImageAsset(storagePath: string): Promise<void> {
  if (!storagePath) return;

  if (storagePath.startsWith("public/uploads/")) {
    const rel = storagePath.slice("public/uploads/".length);
    const uploadsRoot = path.join(/*turbopackIgnore: true*/ process.cwd(), "public", "uploads");
    const resolved = path.resolve(/*turbopackIgnore: true*/ uploadsRoot, rel);
    if (resolved.startsWith(uploadsRoot)) {
      try {
        await unlink(resolved);
      } catch {
        // Ignore missing local file
      }
    }
    return;
  }

  const admin = await getFirebaseAdmin();
  const bucketName =
    process.env.FIREBASE_STORAGE_BUCKET ||
    process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET;

  if (admin && bucketName) {
    try {
      await admin.storage.bucket(bucketName).file(storagePath).delete();
    } catch {
      // Ignore missing cloud file
    }
  }
}
