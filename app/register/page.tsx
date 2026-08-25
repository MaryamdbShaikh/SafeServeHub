"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Navbar from "@/components/layout/Navbar";
import Link from "next/link";

export default function RegisterPage() {
  const router = useRouter();

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [otp, setOtp] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [otpVerified, setOtpVerified] = useState(false);

  const [resendCountdown, setResendCountdown] = useState(0);

  const [resendingOtp, setResendingOtp] = useState(false);
  const [sendingOtp, setSendingOtp] = useState(false);
  const [verifyingOtp, setVerifyingOtp] = useState(false);

  /*
   * OTP RESEND COUNTDOWN
   */
  useEffect(() => {
    if (resendCountdown <= 0) return;

    const timer = setInterval(() => {
      setResendCountdown((prev) => prev - 1);
    }, 1000);

    return () => clearInterval(timer);
  }, [resendCountdown]);

  /*
   * SEND OTP
   */
  async function handleSendOtp() {
    if (!email.trim()) {
      alert("Please enter your email first.");
      return;
    }

    try {
      setSendingOtp(true);

      const response = await fetch("/api/auth/send-otp", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email,
        }),
      });

      const data = await response.json();

      if (response.ok) {
        alert(data.message);

        setOtpSent(true);
        setOtp("");
        setOtpVerified(false);

        // Start 15-second resend countdown
        setResendCountdown(15);
      } else {
        alert(data.message || "Failed to send OTP.");
      }
    } catch (error) {
      console.error("SEND OTP ERROR:", error);
      alert("Failed to send OTP.");
    } finally {
      setSendingOtp(false);
    }
  }

  /*
   * RESEND OTP
   */
  async function handleResendOtp() {
    if (resendCountdown > 0 || resendingOtp) {
      return;
    }

    if (!email.trim()) {
      alert("Please enter your email first.");
      return;
    }

    try {
      setResendingOtp(true);

      const response = await fetch("/api/auth/send-otp", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email,
        }),
      });

      const data = await response.json();

      if (response.ok) {
        alert("A new OTP has been sent to your email.");

        // Clear old OTP
        setOtp("");

        // New OTP must be verified again
        setOtpVerified(false);

        // Restart countdown
        setResendCountdown(15);
      } else {
        alert(data.message || "Failed to resend OTP.");
      }
    } catch (error) {
      console.error("RESEND OTP ERROR:", error);
      alert("Failed to resend OTP.");
    } finally {
      setResendingOtp(false);
    }
  }

  /*
   * VERIFY OTP
   */
  async function handleVerifyOtp() {
    if (!otp.trim()) {
      alert("Please enter OTP.");
      return;
    }

    try {
      setVerifyingOtp(true);

      const response = await fetch("/api/auth/verify-otp", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email,
          otp,
        }),
      });

      const data = await response.json();

      if (response.ok) {
        alert(data.message);

        setOtpVerified(true);
      } else {
        alert(data.message || "Invalid OTP.");
      }
    } catch (error) {
      console.error("VERIFY OTP ERROR:", error);
      alert("OTP verification failed.");
    } finally {
      setVerifyingOtp(false);
    }
  }

  /*
   * REGISTER
   *
   * IMPORTANT:
   * Registration does NOT log the user in.
   *
   * We store the newly-created user temporarily as
   * "registrationUser" only if your next page needs
   * the user's ID for role/profile setup.
   *
   * The actual "user" login session is removed.
   */
  const handleRegister = async () => {
    if (!otpVerified) {
      alert("Please verify your email first.");
      return;
    }

    if (!fullName.trim()) {
      alert("Please enter your full name.");
      return;
    }

    if (!email.trim()) {
      alert("Please enter your email.");
      return;
    }

    if (password.length < 6) {
      alert("Password must be at least 6 characters.");
      return;
    }

    if (password !== confirmPassword) {
      alert("Passwords do not match!");
      return;
    }

    try {
      const response = await fetch("/api/auth/register", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          fullName,
          email,
          password,
          role: "FBO",
        }),
      });

      const data = await response.json();

      if (response.ok) {
        console.log("REGISTER API RESPONSE:", data);

        /*
         * IMPORTANT:
         *
         * Do NOT store the newly registered user
         * as "user", because "user" represents
         * the logged-in session in your project.
         *
         * Instead, keep it temporarily if the
         * choose-role/profile pages need the ID.
         */
        if (data.user) {
          localStorage.setItem(
            "registrationUser",
            JSON.stringify(data.user)
          );
        }

        // Make absolutely sure registration
        // does not count as login.
        localStorage.removeItem("user");

        alert(
          data.message ||
            "Registration successful! Please login to continue."
        );

        /*
         * Send the user to LOGIN.
         *
         * They must authenticate again before
         * accessing the dashboard.
         */
        router.replace("/login");
      } else {
        alert(data.message || "Registration failed");
      }
    } catch (error) {
      console.error("REGISTER ERROR:", error);
      alert("Something went wrong.");
    }
  };

  return (
    <>
      <Navbar />

      <main className="flex min-h-screen items-center justify-center bg-slate-100 px-4 py-10">
        <div className="w-full max-w-lg rounded-2xl bg-white p-8 shadow-xl">

          {/* Heading */}

          <h1 className="mb-2 text-center text-3xl font-bold">
            Create Your Account
          </h1>

          <p className="mb-8 text-center text-gray-500">
            Join SafeServe Hub today
          </p>

          <div className="space-y-4">

            {/* Full Name */}

            <input
              type="text"
              placeholder="Full Name"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="w-full rounded-lg border p-3 outline-none focus:border-emerald-600"
            />

            {/* Email + OTP */}

            <div className="space-y-3">

              <input
                type="email"
                placeholder="Email Address"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                disabled={otpVerified}
                className="w-full rounded-lg border p-3 outline-none focus:border-emerald-600 disabled:bg-gray-100"
              />

              {/* SEND OTP */}

              {!otpSent ? (

                <button
                  type="button"
                  onClick={handleSendOtp}
                  disabled={sendingOtp}
                  className="w-full rounded-lg bg-blue-600 p-3 font-semibold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-gray-400"
                >
                  {sendingOtp
                    ? "Sending OTP..."
                    : "Send OTP"}
                </button>

              ) : (

                <div className="space-y-3">

                  {/* OTP INPUT */}

                  <input
                    type="text"
                    placeholder="Enter 6-digit OTP"
                    value={otp}
                    onChange={(e) =>
                      setOtp(e.target.value)
                    }
                    disabled={otpVerified}
                    maxLength={6}
                    className="w-full rounded-lg border p-3 outline-none focus:border-emerald-600 disabled:bg-gray-100"
                  />

                  {/* RESEND OTP */}

                  <button
                    type="button"
                    onClick={handleResendOtp}
                    disabled={
                      resendCountdown > 0 ||
                      resendingOtp
                    }
                    className="w-full rounded-lg bg-blue-600 p-3 font-semibold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-gray-400"
                  >
                    {resendingOtp
                      ? "Sending..."
                      : resendCountdown > 0
                      ? `Resend OTP in ${resendCountdown}s`
                      : "Resend OTP"}
                  </button>

                  {/* VERIFY OTP */}

                  {!otpVerified ? (

                    <button
                      type="button"
                      onClick={handleVerifyOtp}
                      disabled={verifyingOtp}
                      className="w-full rounded-lg bg-orange-600 p-3 font-semibold text-white hover:bg-orange-700 disabled:cursor-not-allowed disabled:bg-gray-400"
                    >
                      {verifyingOtp
                        ? "Verifying..."
                        : "Verify OTP"}
                    </button>

                  ) : (

                    <div className="rounded-lg bg-green-100 p-3 text-center font-semibold text-green-700">
                      ✅ Email Verified Successfully
                    </div>

                  )}

                </div>
              )}

            </div>

            {/* Password */}

            <input
              type="password"
              placeholder="Password"
              value={password}
              onChange={(e) =>
                setPassword(e.target.value)
              }
              className="w-full rounded-lg border p-3 outline-none focus:border-emerald-600"
            />

            {/* Confirm Password */}

            <input
              type="password"
              placeholder="Confirm Password"
              value={confirmPassword}
              onChange={(e) =>
                setConfirmPassword(e.target.value)
              }
              className="w-full rounded-lg border p-3 outline-none focus:border-emerald-600"
            />

            {/* REGISTER */}

            <button
              type="button"
              onClick={handleRegister}
              disabled={!otpVerified}
              className="w-full rounded-lg bg-emerald-600 p-3 font-semibold text-white transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:bg-gray-400"
            >
              Continue
            </button>

          </div>

          {/* Login */}

          <p className="mt-6 text-center text-sm text-gray-600">
            Already have an account?

            <Link
              href="/login"
              className="ml-1 font-semibold text-emerald-600 hover:text-emerald-700"
            >
              Login
            </Link>
          </p>

        </div>
      </main>
    </>
  );
}