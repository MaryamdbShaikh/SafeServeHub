"use client";

import { useState } from "react";
import Link from "next/link";
import Navbar from "@/components/layout/Navbar";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  async function handleForgotPassword() {
    if (!email.trim()) {
      setMessage("Please enter your email address.");
      return;
    }

    try {
      setLoading(true);
      setMessage("");

      const response = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email: email.trim().toLowerCase(),
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        setMessage(
          data.message || "Something went wrong. Please try again."
        );
        return;
      }

      setMessage(
        data.message ||
          "If an account exists with this email, a password reset link has been sent."
      );
    } catch (error) {
      console.error("FORGOT PASSWORD ERROR:", error);
      setMessage("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <Navbar />

      <main className="flex min-h-screen items-center justify-center bg-slate-100 px-4">
        <div className="w-full max-w-md rounded-2xl bg-white p-8 shadow-lg">
          <h1 className="mb-3 text-center text-3xl font-bold text-gray-800">
            Forgot Password?
          </h1>

          <p className="mb-6 text-center text-sm text-gray-500">
            Enter your registered email address and we&apos;ll send you a
            secure link to reset your password.
          </p>

          <input
            type="email"
            placeholder="Enter your email"
            className="mb-4 w-full rounded-lg border border-gray-300 p-3 outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              setMessage("");
            }}
          />

          <button
            type="button"
            onClick={handleForgotPassword}
            disabled={loading}
            className="w-full rounded-lg bg-emerald-600 p-3 font-semibold text-white hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? "Sending..." : "Send Reset Link"}
          </button>

          {message && (
            <div className="mt-5 rounded-lg bg-slate-100 p-4 text-center text-sm text-gray-700">
              {message}
            </div>
          )}

          <p className="mt-6 text-center text-sm text-gray-600">
            Remember your password?
            <Link
              href="/login"
              className="ml-1 font-semibold text-emerald-600 hover:text-emerald-700"
            >
              Back to Login
            </Link>
          </p>
        </div>
      </main>
    </>
  );
}