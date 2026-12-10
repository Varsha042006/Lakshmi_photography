"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Loader2, Lock, ShieldCheck } from "lucide-react";
import { signInWithEmailAndPassword } from "firebase/auth";
import { Logo } from "@/components/ui/Logo";
import { getFirebaseClient } from "@/lib/firebase";

export default function AdminLoginPage() {
  const router = useRouter();
  const [checking, setChecking] = useState(true);
  const [hasAdmin, setHasAdmin] = useState(true);
  const [firebaseConfigured, setFirebaseConfigured] = useState(false);

  // Form states
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    fetch("/api/admin/status")
      .then((res) => res.json())
      .then((data) => {
        if (!active) return;
        if (data.authenticated) {
          router.replace("/admin/dashboard");
          return;
        }
        setHasAdmin(Boolean(data.hasAdmin));
        setFirebaseConfigured(Boolean(data.firebaseConfigured));
      })
      .catch(() => {
        if (active) setError("Unable to verify studio portal status.");
      })
      .finally(() => {
        if (active) setChecking(false);
      });

    return () => {
      active = false;
    };
  }, [router]);

  const handleFirstAdminSetup = async (e: FormEvent) => {
    e.preventDefault();
    setError("");

    if (!name.trim() || !email.trim() || password.length < 8) {
      setError("Please fill all fields and use a password of at least 8 characters.");
      return;
    }
    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/admin/setup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Setup failed");
        return;
      }
      router.replace("/admin/dashboard");
    } catch {
      setError("Network error during administrator setup.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleLogin = async (e: FormEvent) => {
    e.preventDefault();
    setError("");

    if (!email.trim() || !password) {
      setError("Please enter your email and password.");
      return;
    }

    setSubmitting(true);
    try {
      // If Firebase Client & Admin are configured, attempt Firebase Auth first
      const firebase = getFirebaseClient();
      if (firebase && firebaseConfigured) {
        try {
          const cred = await signInWithEmailAndPassword(
            firebase.auth,
            email.trim(),
            password
          );
          const idToken = await cred.user.getIdToken();
          const fbRes = await fetch("/api/admin/login", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ idToken }),
          });
          if (fbRes.ok) {
            router.replace("/admin/dashboard");
            return;
          }
        } catch {
          // Fall through to standard studio credentials check if user exists in PostgreSQL
        }
      }

      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Invalid credentials.");
        return;
      }

      router.replace("/admin/dashboard");
    } catch {
      setError("Network error while signing in.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#FAF8F2] text-[#29251F] flex flex-col justify-between px-4 py-10">
      <div className="max-w-md w-full mx-auto my-auto">
        <div className="text-center mb-8 flex flex-col items-center">
          <Logo variant="dark" showTagline />
        </div>

        <div className="bg-white border border-[#B99A60]/35 p-8 sm:p-10 space-y-6">
          {checking ? (
            <div className="py-12 flex flex-col items-center gap-3 text-[#817363]">
              <Loader2 className="w-6 h-6 animate-spin text-[#B99A60]" />
              <span className="text-xs tracking-[0.2em] uppercase">
                Verifying Studio Access
              </span>
            </div>
          ) : !hasAdmin ? (
            <>
              <div className="space-y-2 text-center">
                <ShieldCheck className="w-8 h-8 text-[#B99A60] mx-auto" />
                <p className="text-[10px] tracking-[0.26em] uppercase text-[#B99A60]">
                  First-Time Studio Setup
                </p>
                <h1 className="font-playfair text-2xl sm:text-3xl font-normal">
                  Create Administrator Account
                </h1>
                <p className="text-xs text-[#817363] leading-relaxed">
                  No administrator exists yet. Create your private studio owner
                  credentials below. Public registration locks permanently after
                  this step.
                </p>
              </div>

              {error && (
                <div className="p-3 bg-[#FAF8F2] border-l-2 border-red-700 text-xs text-red-800">
                  {error}
                </div>
              )}

              <form onSubmit={handleFirstAdminSetup} className="space-y-4">
                <div>
                  <label className="block text-[10px] tracking-[0.2em] uppercase text-[#817363] mb-1.5">
                    Owner Name
                  </label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Lakshmi Studio Admin"
                    className="w-full px-3.5 py-2.5 bg-[#FAF8F2] border border-[#EAE3D6] focus:border-[#B99A60] focus:outline-none text-sm"
                  />
                </div>
                <div>
                  <label className="block text-[10px] tracking-[0.2em] uppercase text-[#817363] mb-1.5">
                    Administrator Email
                  </label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="varshvarsha507@gmail.com"
                    className="w-full px-3.5 py-2.5 bg-[#FAF8F2] border border-[#EAE3D6] focus:border-[#B99A60] focus:outline-none text-sm"
                  />
                </div>
                <div>
                  <label className="block text-[10px] tracking-[0.2em] uppercase text-[#817363] mb-1.5">
                    Password (Min 8 Characters)
                  </label>
                  <input
                    type="password"
                    required
                    minLength={8}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-[#FAF8F2] border border-[#EAE3D6] focus:border-[#B99A60] focus:outline-none text-sm"
                  />
                </div>
                <div>
                  <label className="block text-[10px] tracking-[0.2em] uppercase text-[#817363] mb-1.5">
                    Confirm Password
                  </label>
                  <input
                    type="password"
                    required
                    minLength={8}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-[#FAF8F2] border border-[#EAE3D6] focus:border-[#B99A60] focus:outline-none text-sm"
                  />
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full py-3.5 bg-[#29251F] text-[#FAF8F2] text-[11px] tracking-[0.22em] uppercase font-medium hover:bg-[#B99A60] hover:text-[#29251F] transition-colors flex items-center justify-center gap-2 disabled:opacity-60"
                >
                  {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
                  Complete Setup &amp; Open Dashboard
                </button>
              </form>
            </>
          ) : (
            <>
              <div className="space-y-2 text-center">
                <Lock className="w-7 h-7 text-[#B99A60] mx-auto" />
                <p className="text-[10px] tracking-[0.26em] uppercase text-[#B99A60]">
                  Protected Studio Portal
                </p>
                <h1 className="font-playfair text-2xl sm:text-3xl font-normal">
                  Administrator Login
                </h1>
              </div>

              {error && (
                <div className="p-3 bg-[#FAF8F2] border-l-2 border-red-700 text-xs text-red-800">
                  {error}
                </div>
              )}

              <form onSubmit={handleLogin} className="space-y-4">
                <div>
                  <label
                    htmlFor="admin-email"
                    className="block text-[10px] tracking-[0.2em] uppercase text-[#817363] mb-1.5"
                  >
                    Email Address
                  </label>
                  <input
                    id="admin-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Administrator email"
                    className="w-full px-3.5 py-2.5 bg-[#FAF8F2] border border-[#EAE3D6] focus:border-[#B99A60] focus:outline-none text-sm"
                  />
                </div>

                <div>
                  <label
                    htmlFor="admin-password"
                    className="block text-[10px] tracking-[0.2em] uppercase text-[#817363] mb-1.5"
                  >
                    Password
                  </label>
                  <input
                    id="admin-password"
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full px-3.5 py-2.5 bg-[#FAF8F2] border border-[#EAE3D6] focus:border-[#B99A60] focus:outline-none text-sm"
                  />
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full py-3.5 bg-[#29251F] text-[#FAF8F2] text-[11px] tracking-[0.22em] uppercase font-medium hover:bg-[#B99A60] hover:text-[#29251F] transition-colors flex items-center justify-center gap-2 disabled:opacity-60"
                >
                  {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
                  {submitting ? "Signing In..." : "Sign In to Dashboard"}
                </button>
              </form>
            </>
          )}
        </div>

        <div className="mt-6 text-center">
          <Link
            href="/"
            className="text-xs tracking-[0.18em] uppercase text-[#817363] hover:text-[#29251F]"
          >
            &larr; Return to Public Website
          </Link>
        </div>
      </div>
    </div>
  );
}
