"use client";

import { useEffect, useState } from "react";
import Navbar from "@/components/layout/Navbar";
import Link from "next/link";

interface Expert {
  id: number;
  currentPosition: string;
  user: {
    id: number;
    fullName: string;
    email: string;
    role: string;
  };
}

export default function ExploreExpertsPage() {
  const [experts, setExperts] = useState<Expert[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadExperts() {
      try {
        const response = await fetch("/api/experts");

        const data = await response.json();

        if (!response.ok) {
          setError(data.message || "Failed to load experts.");
          return;
        }

        setExperts(data);
      } catch (error) {
        console.error("LOAD EXPERTS ERROR:", error);
        setError("Something went wrong while loading experts.");
      } finally {
        setLoading(false);
      }
    }

    loadExperts();
  }, []);

  return (
    <>
      <Navbar />

      <main className="min-h-screen bg-slate-100 py-10">
        <div className="mx-auto max-w-7xl px-6">

          <h1 className="mb-2 text-4xl font-bold">
            Explore Experts
          </h1>

          <p className="mb-10 text-gray-500">
            Find verified food safety professionals.
          </p>

          {/* Loading */}
          {loading && (
            <div className="rounded-2xl bg-white p-10 text-center shadow-lg">
              <p className="text-lg text-gray-500">
                Loading experts...
              </p>
            </div>
          )}

          {/* Error */}
          {!loading && error && (
            <div className="rounded-2xl bg-white p-10 text-center shadow-lg">
              <p className="text-lg text-red-600">
                {error}
              </p>
            </div>
          )}

          {/* No experts */}
          {!loading && !error && experts.length === 0 && (
            <div className="rounded-2xl bg-white p-10 text-center shadow-lg">
              <p className="text-lg text-gray-500">
                No experts have registered yet.
              </p>
            </div>
          )}

          {/* Experts */}
          {!loading && !error && experts.length > 0 && (
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">

              {experts.map((expert) => (
                <div
                  key={expert.id}
                  className="rounded-2xl bg-white p-6 shadow-lg transition hover:-translate-y-1 hover:shadow-xl"
                >

                  {/* Avatar */}
                  <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100 text-2xl font-bold text-emerald-700">
                    {expert.user.fullName
                      ? expert.user.fullName.charAt(0).toUpperCase()
                      : "E"}
                  </div>

                  {/* Name */}
                  <h2 className="text-2xl font-bold">
                    {expert.user.fullName}
                  </h2>

                  {/* Position */}
                  <p className="mt-2 text-gray-600">
                    {expert.currentPosition}
                  </p>

                  {/* Profile Button */}
                  <Link href={`/expert/${expert.id}`}>
                    <button
                      type="button"
                      className="mt-6 w-full rounded-lg bg-emerald-600 py-3 text-white transition hover:bg-emerald-700"
                    >
                      View Profile
                    </button>
                  </Link>

                </div>
              ))}

            </div>
          )}

        </div>
      </main>
    </>
  );
}