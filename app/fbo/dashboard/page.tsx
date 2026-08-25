"use client";

import Navbar from "@/components/layout/Navbar";
import NotificationBell from "@/components/notifications/NotificationBell";
import LogoutButton from "@/components/auth/LogoutButton";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

export default function FBODashboard() {
  const router = useRouter();

  const [activeRequirements, setActiveRequirements] = useState(0);
  const [hiredExperts, setHiredExperts] = useState(0);
  const [requirements, setRequirements] = useState<any[]>([]);
  const [checkingAuth, setCheckingAuth] = useState(true);

  async function deleteRequirement(id: number) {
    const confirmDelete = confirm(
      "Are you sure you want to delete this requirement?"
    );

    if (!confirmDelete) return;

    try {
      const response = await fetch("/api/requirements/delete", {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          id,
        }),
      });

      const data = await response.json();

      if (response.ok) {
        alert(data.message);

        setRequirements((prev) =>
          prev.filter((req) => req.id !== id)
        );

        setActiveRequirements((prev) =>
          Math.max(0, prev - 1)
        );
      } else {
        alert(data.message);
      }
    } catch (error) {
      console.error("DELETE REQUIREMENT ERROR:", error);
      alert("Something went wrong.");
    }
  }

  useEffect(() => {
    const userString = localStorage.getItem("user");

    // No logged-in user
    if (!userString) {
      router.replace("/login");
      return;
    }

    let user: any;

    try {
      user = JSON.parse(userString);
    } catch (error) {
      console.error("INVALID USER DATA:", error);

      localStorage.removeItem("user");
      router.replace("/login");
      return;
    }

    // Only FBO users can access this dashboard
    if (
      !user ||
      !user.id ||
      user.role !== "FBO" ||
      !user.fboId
    ) {
      router.replace("/login");
      return;
    }

    setCheckingAuth(false);

    async function loadDashboard() {
      try {
        const response = await fetch("/api/fbo/dashboard", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            fboId: user.fboId,
          }),
          cache: "no-store",
        });

        if (!response.ok) {
          throw new Error("Failed to load dashboard.");
        }

        const data = await response.json();

        console.log("FBO Dashboard API:", data);

        setActiveRequirements(
          data.activeRequirements ?? 0
        );

        setHiredExperts(
          data.hiredExperts ?? 0
        );

        setRequirements(
          data.requirements ?? []
        );
      } catch (error) {
        console.error("FBO DASHBOARD ERROR:", error);
      }
    }

    loadDashboard();
  }, [router]);

  // Prevent dashboard from appearing
  // before authentication is checked
  if (checkingAuth) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-100">
        <div className="text-lg font-semibold text-gray-600">
          Checking authentication...
        </div>
      </div>
    );
  }

  return (
    <>
      <Navbar />

      <main className="min-h-screen bg-slate-100 p-8">

        <div className="mx-auto max-w-7xl">

          {/* =========================
              DASHBOARD HEADER
          ========================== */}

          <div className="mb-8 flex items-center justify-between">

            <div>
              <h1 className="text-3xl font-bold text-gray-800">
                FBO Dashboard
              </h1>

              <p className="mt-1 text-gray-500">
                Manage your food business requirements.
              </p>
            </div>

            {/* Notification + Logout */}

            <div className="flex items-center gap-4">
              <NotificationBell />
              <LogoutButton />
            </div>

          </div>

          {/* =========================
              WELCOME
          ========================== */}

          <div className="mb-8 rounded-3xl bg-emerald-600 p-8 text-white">

            <h1 className="text-4xl font-bold">
              Welcome 👋
            </h1>

            <p className="mt-2 text-lg text-emerald-100">
              Manage your food business requirements
              and connect with verified experts.
            </p>

          </div>

          {/* =========================
              STATISTICS
          ========================== */}

          <div className="grid gap-6 md:grid-cols-2">

            <div className="rounded-2xl bg-white p-6 shadow">

              <h3 className="text-gray-500">
                Active Requirements
              </h3>

              <p className="mt-3 text-4xl font-bold">
                {activeRequirements}
              </p>

            </div>

            <div className="rounded-2xl bg-white p-6 shadow">

              <h3 className="text-gray-500">
                Hired Experts
              </h3>

              <p className="mt-3 text-4xl font-bold">
                {hiredExperts}
              </p>

            </div>

          </div>

          {/* =========================
              POST REQUIREMENT
          ========================== */}

          <div className="mt-10">

            <Link href="/fbo/post-requirement">

              <button className="rounded-xl bg-emerald-600 px-8 py-4 text-lg font-semibold text-white hover:bg-emerald-700">
                + Post New Requirement
              </button>

            </Link>

          </div>

          {/* =========================
              MY REQUIREMENTS
          ========================== */}

          <div className="mt-12 rounded-3xl bg-white p-8 shadow">

            <div className="mb-6 flex items-center justify-between">

              <h2 className="text-2xl font-bold">
                My Requirements
              </h2>

            </div>

            {requirements.length === 0 ? (

              <div className="rounded-xl border border-dashed border-gray-300 p-10 text-center">

                <h3 className="text-xl font-semibold">
                  No Requirements Yet
                </h3>

                <p className="mt-2 text-gray-500">
                  Create your first requirement to
                  connect with food safety experts.
                </p>

              </div>

            ) : (

              <div className="space-y-4">

                {requirements.map((req) => (

                  <div
                    key={req.id}
                    className="rounded-xl border p-5"
                  >

                    <div className="flex items-start justify-between">

                      <div>

                        <h3 className="text-xl font-semibold">
                          {req.title}
                        </h3>

                        <p className="text-emerald-600">
                          {req.category}
                        </p>

                        <p className="mt-2 text-gray-600">
                          {req.description}
                        </p>

                        <p className="mt-3 text-sm text-gray-400">
                          Budget:{" "}
                          {req.budget ?? "Not specified"}
                        </p>

                      </div>

                    </div>

                    {/* Requirement Actions */}

                    <div className="mt-5 flex gap-3">

                      <Link
                        href={`/fbo/requirement/${req.id}`}
                      >
                        <button className="rounded-lg bg-slate-800 px-4 py-2 text-white hover:bg-slate-900">
                          View
                        </button>
                      </Link>

                      <Link
                        href={`/fbo/edit-requirement/${req.id}`}
                      >
                        <button className="rounded-lg bg-blue-600 px-4 py-2 text-white hover:bg-blue-700">
                          Edit
                        </button>
                      </Link>

                      <button
                        onClick={() =>
                          deleteRequirement(req.id)
                        }
                        className="rounded-lg bg-red-600 px-4 py-2 text-white hover:bg-red-700"
                      >
                        Delete
                      </button>

                    </div>

                  </div>

                ))}

              </div>

            )}

          </div>

        </div>

      </main>
    </>
  );
}