"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Navbar from "@/components/layout/Navbar";

export default function LoginPage() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleLogin() {
    if (!email.trim() || !password.trim()) {
      alert("Please enter your email and password.");
      return;
    }

    try {
      setLoading(true);

      // Clear any previous account data first.
      localStorage.removeItem("user");

      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email: email.trim().toLowerCase(),
          password,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        alert(data.message || "Login failed.");
        return;
      }

      if (!data.user || !data.user.role) {
        alert("Invalid login response.");
        return;
      }

      // ==========================================
      // FBO LOGIN
      // ==========================================

      if (data.user.role === "FBO") {
        const fboUser = {
          id: data.user.id,
          fullName: data.user.fullName,
          email: data.user.email,
          role: "FBO",
          fboId: data.user.fboId,
        };

        localStorage.setItem(
          "user",
          JSON.stringify(fboUser)
        );

        alert(data.message);

        router.replace("/fbo/dashboard");
        return;
      }

      // ==========================================
      // EXPERT LOGIN
      // ==========================================

      if (data.user.role === "EXPERT") {
        const expertUser = {
          id: data.user.id,
          fullName: data.user.fullName,
          email: data.user.email,
          role: "EXPERT",
          expertId: data.user.expertId,
        };

        localStorage.setItem(
          "user",
          JSON.stringify(expertUser)
        );

        alert(data.message);

        router.replace("/expert/dashboard");
        return;
      }

      // ==========================================
      // INVALID ROLE
      // ==========================================

      localStorage.removeItem("user");

      alert(
        "Invalid account role. Please contact the administrator."
      );
    } catch (error) {
      console.error("LOGIN ERROR:", error);
      alert("Something went wrong while logging in.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <Navbar />

      <main className="flex min-h-screen items-center justify-center bg-slate-100">
        <div className="w-full max-w-md rounded-2xl bg-white p-8 shadow-lg">

          <h1 className="mb-6 text-center text-3xl font-bold">
            Login
          </h1>

          <input
            type="email"
            placeholder="Email"
            className="mb-4 w-full rounded-lg border p-3"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />

          <input
            type="password"
            placeholder="Password"
            className="mb-6 w-full rounded-lg border p-3"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />

          <button
            onClick={handleLogin}
            disabled={loading}
            className="w-full rounded-lg bg-emerald-600 p-3 font-semibold text-white hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? "Logging in..." : "Login"}
          </button>

          {/* REGISTER */}
          <p className="mt-6 text-center text-sm text-gray-600">
            Don't have an account?

            <a
              href="/register"
              className="ml-1 font-semibold text-emerald-600 hover:underline"
            >
              Register
            </a>
          </p>

          {/* FORGOT PASSWORD */}
          <p className="mt-3 text-center text-sm">
            <a
              href="/forgot-password"
              className="font-semibold text-emerald-600 hover:underline"
            >
              Forgot Password?
            </a>
          </p>

        </div>
      </main>
    </>
  );
}