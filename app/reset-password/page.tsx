"use client";

import { Suspense, useState } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import Navbar from "@/components/layout/Navbar";

function ResetPasswordContent() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const token = searchParams.get("token");

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleResetPassword() {
    if (!token) {
      alert("Invalid or missing password reset link.");
      return;
    }

    if (!password || !confirmPassword) {
      alert("Please enter your new password.");
      return;
    }

    if (password.length < 8) {
      alert("Password must be at least 8 characters long.");
      return;
    }

    if (password !== confirmPassword) {
      alert("Passwords do not match.");
      return;
    }

    try {
      setLoading(true);

      const response = await fetch("/api/auth/reset-password", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          token,
          password,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        alert(data.message || "Unable to reset your password.");
        return;
      }

      alert(
        "Password reset successfully. You can now login with your new password."
      );

      router.replace("/login");
    } catch (error) {
      console.error("RESET PASSWORD ERROR:", error);

      alert("Something went wrong. Please try again later.");
    } finally {
      setLoading(false);
    }
  }

  if (!token) {
    return (
      <>
        <Navbar />

        <main className="flex min-h-screen items-center justify-center bg-slate-100">
          <div className="w-full max-w-md rounded-2xl bg-white p-8 text-center shadow-lg">
            <h1 className="text-2xl font-bold text-red-600">
              Invalid Reset Link
            </h1>

            <p className="mt-3 text-gray-600">
              This password reset link is invalid or incomplete.
            </p>

            <button
              type="button"
              onClick={() => router.replace("/login")}
              className="mt-6 rounded-lg bg-emerald-600 px-6 py-3 font-semibold text-white hover:bg-emerald-700"
            >
              Back to Login
            </button>
          </div>
        </main>
      </>
    );
  }

  return (
    <>
      <Navbar />

      <main className="flex min-h-screen items-center justify-center bg-slate-100 px-4">
        <div className="w-full max-w-md rounded-2xl bg-white p-8 shadow-lg">
          <h1 className="mb-2 text-center text-3xl font-bold text-gray-800">
            Reset Password
          </h1>

          <p className="mb-6 text-center text-sm text-gray-500">
            Enter a new password for your SafeServe Hub account.
          </p>

          <label className="mb-2 block text-sm font-semibold text-gray-700">
            New Password
          </label>

          <input
            type="password"
            placeholder="Enter new password"
            className="mb-4 w-full rounded-lg border p-3 outline-none focus:border-emerald-500"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />

          <label className="mb-2 block text-sm font-semibold text-gray-700">
            Confirm Password
          </label>

          <input
            type="password"
            placeholder="Confirm new password"
            className="mb-6 w-full rounded-lg border p-3 outline-none focus:border-emerald-500"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
          />

          <button
            type="button"
            onClick={handleResetPassword}
            disabled={loading}
            className="w-full rounded-lg bg-emerald-600 p-3 font-semibold text-white hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? "Resetting Password..." : "Reset Password"}
          </button>

          <p className="mt-6 text-center text-sm text-gray-600">
            Remember your password?

            <button
              type="button"
              onClick={() => router.replace("/login")}
              className="ml-1 font-semibold text-emerald-600 hover:underline"
            >
              Login
            </button>
          </p>
        </div>
      </main>
    </>
  );
}

export default function ResetPasswordPage() {
  return (
    <Suspense
      fallback={
        <>
          <Navbar />

          <main className="flex min-h-screen items-center justify-center bg-slate-100">
            <div className="text-gray-600">Loading...</div>
          </main>
        </>
      }
    >
      <ResetPasswordContent />
    </Suspense>
  );
}