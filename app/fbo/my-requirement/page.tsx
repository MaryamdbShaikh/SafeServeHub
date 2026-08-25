"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Navbar from "@/components/layout/Navbar";

export default function MyRequirements() {
  const [requirements, setRequirements] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadRequirements() {
      try {
        const user = JSON.parse(localStorage.getItem("user") || "{}");

        if (!user.id) return;

        const response = await fetch("/api/fbo/dashboard", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            userId: user.id,
          }),
        });

        const data = await response.json();

        setRequirements(data.recentRequirements || []);
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    }

    loadRequirements();
  }, []);

  return (
    <>
      <Navbar />

      <main className="min-h-screen bg-slate-100 p-8">

        <div className="mx-auto max-w-6xl">

          <div className="mb-8 flex items-center justify-between">

            <h1 className="text-4xl font-bold">
              My Requirements
            </h1>

            <Link href="/fbo/post-requirement">
              <button className="rounded-lg bg-emerald-600 px-6 py-3 font-semibold text-white hover:bg-emerald-700">
                + New Requirement
              </button>
            </Link>

          </div>

          {loading ? (

            <div className="rounded-xl bg-white p-10 text-center shadow">
              Loading...
            </div>

          ) : requirements.length === 0 ? (

            <div className="rounded-xl bg-white p-10 text-center shadow">

              <h2 className="text-2xl font-semibold">
                No Requirements Found
              </h2>

              <p className="mt-3 text-gray-500">
                Post your first requirement.
              </p>

            </div>

          ) : (

            <div className="space-y-6">

              {requirements.map((req: any) => (

                <div
                  key={req.id}
                  className="rounded-2xl bg-white p-6 shadow"
                >

                  <div className="flex items-start justify-between">

                    <div>

                      <h2 className="text-2xl font-bold">
                        {req.title}
                      </h2>

                      <p className="mt-2 text-emerald-600">
                        {req.category}
                      </p>

                    </div>

                    <div className="text-right">

                      <p className="text-sm text-gray-500">
                        Budget
                      </p>

                      <p className="font-semibold">
                        {req.budget ?? "Not Specified"}
                      </p>

                    </div>

                  </div>

                  <p className="mt-5 text-gray-700">
                    {req.description}
                  </p>

                  <div className="mt-5">

                    <p className="text-sm text-gray-500">
                      Deadline:
                    </p>

                    <p>
                      {req.deadline
                        ? new Date(req.deadline).toLocaleDateString()
                        : "No Deadline"}
                    </p>

                  </div>

                  <div className="mt-6 flex gap-3">

                    <Link href={`/fbo/edit-requirement/${req.id}`}>
                      <button className="rounded-lg bg-blue-600 px-5 py-2 font-semibold text-white hover:bg-blue-700">
                        Edit
                      </button>
                    </Link>

                    <button
                      className="rounded-lg bg-red-600 px-5 py-2 font-semibold text-white hover:bg-red-700"
                    >
                      Delete
                    </button>

                    <Link href={`/fbo/requirement/${req.id}`}>
                      <button className="rounded-lg bg-slate-800 px-5 py-2 font-semibold text-white hover:bg-slate-900">
                        View
                      </button>
                    </Link>
                    <Link href={`/fbo/requirement/${req.id}`}>
  <button className="rounded bg-emerald-600 px-4 py-2 text-white hover:bg-emerald-700">
    View
  </button>
</Link>

                  </div>

                </div>

              ))}

            </div>

          )}

        </div>

      </main>
    </>
  );
}