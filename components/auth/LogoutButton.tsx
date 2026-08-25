"use client";

import { useRouter } from "next/navigation";

export default function LogoutButton() {
  const router = useRouter();

  const handleLogout = () => {
    // Remove logged-in session
    localStorage.removeItem("user");

    // Also remove any temporary registration data
    localStorage.removeItem("registrationUser");

    // Send user to login page
    router.replace("/login");
  };

  return (
    <button
      type="button"
      onClick={handleLogout}
      className="rounded-lg bg-red-600 px-5 py-2 font-medium text-white transition hover:bg-red-700"
    >
      Logout
    </button>
  );
}