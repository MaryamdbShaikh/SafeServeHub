"use client";

import Navbar from "@/components/layout/Navbar";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";

export default function ApplicationDetailsPage() {
  const params = useParams();

  const [loading, setLoading] = useState(true);
  const [application, setApplication] = useState<any>(null);

  useEffect(() => {
    async function loadApplication() {
      try {
        const response = await fetch(
          `/api/applications/${params.id}`
        );

        const data = await response.json();

        if (!response.ok) {
          console.error(data);
          return;
        }

        setApplication(data);
      } catch (error) {
        console.error("LOAD APPLICATION ERROR:", error);
      } finally {
        setLoading(false);
      }
    }

    if (params.id) {
      loadApplication();
    }
  }, [params.id]);

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center text-2xl">
        Loading application...
      </div>
    );
  }

  if (!application) {
    return (
      <div className="flex min-h-screen items-center justify-center text-2xl">
        Application not found.
      </div>
    );
  }

  const expert = application.expert;
  const user = expert.user;
  const requirement = application.requirement;

  return (
    <>
      <Navbar />

      <main className="min-h-screen bg-slate-100 py-10">
        <div className="mx-auto max-w-6xl space-y-8">

          {/* HEADER */}

          <div className="rounded-3xl bg-white p-8 shadow-lg">

            <div className="flex flex-wrap items-start justify-between gap-4">

              <div>
                <p className="text-sm font-semibold uppercase tracking-wide text-emerald-600">
                  Expert Application
                </p>

                <h1 className="mt-2 text-4xl font-bold text-slate-900">
                  {user.fullName}
                </h1>

                <p className="mt-2 text-lg text-slate-600">
                  {expert.currentPosition}
                </p>
              </div>

              <span className="rounded-full bg-yellow-100 px-5 py-2 font-semibold text-yellow-700">
                {application.status}
              </span>

            </div>

          </div>

          {/* EXPERT DETAILS */}

          <div className="rounded-3xl bg-white p-8 shadow-lg">

            <h2 className="mb-6 text-3xl font-bold">
              Expert Details
            </h2>

            <div className="grid gap-6 md:grid-cols-2">

              <Detail
                title="Full Name"
                value={user.fullName}
              />

              <Detail
                title="Email"
                value={user.email}
              />

              <Detail
                title="Current Position"
                value={expert.currentPosition}
              />

              <Detail
                title="Phone Number"
                value={expert.phoneNumber}
              />

              <Detail
                title="PRC"
                value={expert.prc}
              />

              <Detail
                title="CNIC"
                value={expert.cnic}
              />

              <Detail
                title="Domicile"
                value={expert.domicile}
              />

              <Detail
                title="Education"
                value={expert.education}
              />

              <Detail
                title="Experience"
                value={expert.experience}
              />

              <Detail
                title="Certifications"
                value={expert.certifications}
              />

              <Detail
                title="Skills"
                value={expert.skills}
              />

              <Detail
                title="Courses"
                value={expert.courses}
              />

            </div>

            <div className="mt-6">

              <h3 className="mb-2 text-sm font-medium text-gray-500">
                Bio
              </h3>

              <div className="rounded-xl bg-slate-50 p-5">
                <p className="leading-7 text-gray-700">
                  {expert.bio || "N/A"}
                </p>
              </div>

            </div>

            <div className="mt-6">

              <h3 className="mb-2 text-sm font-medium text-gray-500">
                Achievements
              </h3>

              <div className="rounded-xl bg-slate-50 p-5">
                <p className="leading-7 text-gray-700">
                  {expert.achievements || "N/A"}
                </p>
              </div>

            </div>

          </div>

          {/* REQUIREMENT */}

          <div className="rounded-3xl bg-white p-8 shadow-lg">

            <h2 className="mb-6 text-3xl font-bold">
              Applied For
            </h2>

            <div className="space-y-4">

              <h3 className="text-2xl font-bold">
                {requirement.title}
              </h3>

              <p className="font-semibold text-emerald-600">
                {requirement.category}
              </p>

              <p className="leading-7 text-gray-700">
                {requirement.description}
              </p>

              <div className="grid gap-4 md:grid-cols-2">

                <div className="rounded-xl bg-slate-50 p-5">
                  <p className="text-sm text-gray-500">
                    Budget
                  </p>

                  <p className="mt-2 text-xl font-bold">
                    {requirement.budget ?? "Not Specified"}
                  </p>
                </div>

                <div className="rounded-xl bg-slate-50 p-5">
                  <p className="text-sm text-gray-500">
                    Deadline
                  </p>

                  <p className="mt-2 text-xl font-bold">
                    {requirement.deadline
                      ? new Date(
                          requirement.deadline
                        ).toLocaleDateString()
                      : "Not Specified"}
                  </p>
                </div>

              </div>

            </div>

          </div>

          {/* BACK BUTTON */}

          <button
            onClick={() => window.history.back()}
            className="rounded-xl bg-slate-800 px-8 py-3 text-lg font-semibold text-white hover:bg-slate-900"
          >
            Back
          </button>

        </div>
      </main>
    </>
  );
}

function Detail({
  title,
  value,
}: {
  title: string;
  value: string | null | undefined;
}) {
  return (
    <div className="rounded-xl bg-slate-50 p-5">
      <h3 className="text-sm text-gray-500">
        {title}
      </h3>

      <p className="mt-2 text-lg font-semibold text-gray-900">
        {value || "N/A"}
      </p>
    </div>
  );
}