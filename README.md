# Lakshmi Photography — Davangere, Karnataka

**Tagline:** *"Capturing Moments. Creating Memories."*  
**Location:** Davangere, Karnataka, India  
**Phone / WhatsApp:** +91 9945940956  
**Email:** varshvarsha507@gmail.com  

---

## Architecture Overview

- **Frontend:** Next.js App Router, React, TypeScript, Tailwind CSS, Framer Motion, Lucide React
- **Editorial Typography:** Playfair Display, Cormorant Garamond, Inter
- **Backend & Database:**
  - Next.js API Route Handlers (`/api/*`) with server-side validation, rate limiting, and honeypot spam protection
  - PostgreSQL via Drizzle ORM (`src/db/schema.ts`) for immediate, reliable database persistence
  - Complete Firebase SDK integration (`src/lib/firebase.ts`, `src/lib/firebase-admin.ts`, `src/lib/firestore.ts`, `src/lib/storage.ts`) with automatic Firestore & Firebase Storage synchronization when Firebase credentials are configured
- **Security:**
  - No hardcoded admin passwords and no public admin registration
  - One-time first-admin setup locked permanently once an administrator account exists
  - HTTP-only HMAC-signed session cookies (`lp_admin_session`) + optional Firebase ID Token verification (`admin: true` custom claim)
  - Strict `firestore.rules` and `storage.rules` (max 8MB JPEG/PNG/WebP images, admin-only writes)

---

## Local Development Setup

1. Install dependencies:
   ```bash
   npm install
   ```
2. Copy `.env.example` to `.env` and set `DATABASE_URL` and `ADMIN_SESSION_SECRET`.
3. Push Drizzle schema to PostgreSQL:
   ```bash
   npx drizzle-kit push
   ```
4. Start the development server:
   ```bash
   npm run dev
   ```
5. Visit `http://localhost:3000/admin/login` to complete the **First-Time Administrator Setup** (only available when zero admin accounts exist).

---

## Firebase Setup Instructions (Production Cloud Sync)

1. **Create a Firebase Project:**
   - Go to [Firebase Console](https://console.firebase.google.com/) and create a project (e.g., `lakshmi-photography-davangere`).
2. **Enable Firebase Authentication:**
   - Open **Authentication -> Sign-in method** and enable **Email/Password**.
   - Create your admin user in Firebase Authentication, then assign the custom claim `{ "admin": true }` using Firebase Admin SDK in a trusted script:
     ```js
     admin.auth().setCustomUserClaims(uid, { admin: true });
     ```
3. **Create Cloud Firestore:**
   - Open **Firestore Database -> Create database** in **Production mode** (select `asia-south1` Mumbai region for best performance in Karnataka).
   - Deploy rules & indexes:
     ```bash
     firebase deploy --only firestore:rules,firestore:indexes
     ```
4. **Enable Firebase Storage:**
   - Open **Storage -> Get started** in **Production mode**.
   - Deploy storage rules:
     ```bash
     firebase deploy --only storage
     ```
5. **Enable CORS on Firebase Storage (for 3D WebGL Texture Loading):**
   - To allow Three.js WebGL textures to load directly from your Firebase Storage bucket in production, apply a CORS configuration via Google Cloud `gsutil`:
     ```bash
     echo '[{"origin":["*"],"method":["GET"],"maxAgeSeconds":3600}]' > cors.json
     gsutil cors set cors.json gs://<YOUR_STORAGE_BUCKET>
     ```
6. **Configure Firebase App Check (Recommended):**
   - Register your domain under **App Check -> Apps** with **reCAPTCHA v3** and set `NEXT_PUBLIC_FIREBASE_APP_CHECK_SITE_KEY`.
6. **Generate Service Account Credentials:**
   - Go to **Project Settings -> Service Accounts -> Generate new private key**.
   - Copy `project_id`, `client_email`, and `private_key` into your Vercel environment variables (`FIREBASE_PROJECT_ID`, `FIREBASE_CLIENT_EMAIL`, `FIREBASE_PRIVATE_KEY`). Never commit this JSON file to Git.

---

## Deploying to Vercel

1. Push your repository to GitHub/GitLab/Bitbucket.
2. Import the project in [Vercel](https://vercel.com/).
3. Add all environment variables from `.env.example` in **Vercel Project -> Settings -> Environment Variables**:
   - `DATABASE_URL` (Managed PostgreSQL such as Neon, Supabase, or Vercel Postgres)
   - `ADMIN_SESSION_SECRET` (64-character random hex string)
   - `NEXT_PUBLIC_SITE_URL` (`https://lakshmiphotographydavangere.com`)
   - All `NEXT_PUBLIC_FIREBASE_*` and `FIREBASE_*` variables
4. Deploy and run `npx drizzle-kit push` against your production `DATABASE_URL`.
5. **Connect Custom Domain:**
   - Suggested domain: `lakshmiphotographydavangere.com` *(verify availability before purchase)*.
   - Add the domain in **Vercel Project -> Settings -> Domains** and update your DNS `A` / `CNAME` records as instructed by Vercel.
6. **Post-Deployment Verification Checklist:**
   - Visit `/`, `/about`, `/services`, `/gallery`, `/reviews`, `/contact`.
   - Submit a test booking enquiry on `/contact` and confirm it appears in `/admin/dashboard`.
   - Test WhatsApp enquiry links (`https://wa.me/919945940956`).
   - Submit a test review on `/reviews`, verify it stays hidden until approved in `/admin/dashboard`.
   - Upload a real photograph in `/admin/dashboard -> Gallery`, verify it appears on `/gallery`, then replace/remove temporary sample images.
