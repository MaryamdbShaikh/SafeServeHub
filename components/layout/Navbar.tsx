"use client";

import Link from "next/link";

export default function Navbar() {
  return (
    <nav className="sticky top-0 z-50 border-b bg-white/90 backdrop-blur-md">
      <div className="mx-auto flex h-20 max-w-7xl items-center justify-between px-6">

        {/* Logo */}
        <Link
          href="/"
          className="text-3xl font-bold text-emerald-600"
        >
          SafeServe Hub
        </Link>

        {/* Menu */}
        <div className="hidden items-center gap-8 text-gray-700 md:flex">

          <Link
            href="/"
            className="hover:text-emerald-600"
          >
            Home
          </Link>

          <Link
            href="/#services"
            className="hover:text-emerald-600"
          >
            Services
          </Link>

        </div>

        {/* Right Side */}
        <div className="flex items-center gap-5">

          {/* Login */}
          <Link href="/login">
            <button
              className="rounded-lg border border-emerald-600 px-5 py-2 font-medium text-emerald-600 transition hover:bg-emerald-50"
            >
              Login
            </button>
          </Link>

          {/* Register */}
          <Link href="/register">
            <button
              className="rounded-lg bg-emerald-600 px-5 py-2 font-medium text-white transition hover:bg-emerald-700"
            >
              Register
            </button>
          </Link>

        </div>

      </div>
    </nav>
  );
}