"use client";

import Navbar from "@/components/layout/Navbar";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";

export default function RequirementDetailsPage() {
  const params = useParams();

  const [loading, setLoading] = useState(true);
  const [requirement, setRequirement] = useState<any>(null);

  useEffect(() => {
    async function loadRequirement() {
      try {
        const response = await fetch(
          `/api/requirements/${params.id}`
        );

        const data = await response.json();

        setRequirement(data);
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    }

    loadRequirement();
  }, [params.id]);

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center text-2xl">
        Loading...
      </div>
    );
  }

  if (!requirement) {
    return (
      <div className="flex h-screen items-center justify-center text-2xl">
        Requirement not found.
      </div>
    );
  }
async function handleApply() {
  try {
    const user = JSON.parse(localStorage.getItem("user") || "{}");

    if (!user.expertId) {
      alert("Please complete your expert profile first.");
      return;
    }

    const response = await fetch("/api/applications/apply", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        expertId: user.expertId,
        requirementId: requirement.id,
      }),
    });

    const data = await response.json();

    if (response.ok) {
      alert(data.message);
    } else {
      alert(data.message);
    }
  } catch (error) {
    console.error(error);
    alert("Something went wrong.");
  }
}
  return (
    <>
      <Navbar />

      <main className="min-h-screen bg-slate-100 py-10">
        <div className="mx-auto max-w-6xl space-y-8">
                  {/* Requirement Details */}

          <div className="rounded-3xl bg-white p-8 shadow-lg">

            <div className="mb-6 flex items-center justify-between">

              <div>

                <h1 className="text-4xl font-bold">
                  {requirement.title}
                </h1>

                <p className="mt-2 text-lg font-medium text-emerald-600">
                  {requirement.category}
                </p>

              </div>

              <span className="rounded-full bg-emerald-100 px-5 py-2 font-semibold text-emerald-700">
                Open
              </span>

            </div>

            <div className="space-y-6">

              <div>

                <h2 className="mb-2 text-xl font-semibold">
                  Description
                </h2>

                <p className="leading-7 text-gray-700">
                  {requirement.description}
                </p>

              </div>

              <div className="grid gap-6 md:grid-cols-2">

                <div className="rounded-xl bg-slate-50 p-5">

                  <h3 className="text-sm text-gray-500">
                    Budget
                  </h3>

                  <p className="mt-2 text-2xl font-bold text-emerald-700">
                    {requirement.budget ?? "Not Specified"}
                  </p>

                </div>

                <div className="rounded-xl bg-slate-50 p-5">

                  <h3 className="text-sm text-gray-500">
                    Deadline
                  </h3>

                  <p className="mt-2 text-2xl font-bold">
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
                    {/* Client Details */}

          <div className="rounded-3xl bg-white p-8 shadow-lg">

            <h2 className="mb-6 text-3xl font-bold">
              Client (FBO) Details
            </h2>

            <div className="grid gap-6 md:grid-cols-2">

              <div className="rounded-xl bg-slate-50 p-5">

                <h3 className="text-sm text-gray-500">
                  Business Name
                </h3>

                <p className="mt-2 text-xl font-semibold">
                  {requirement.fbo?.businessName ?? "N/A"}
                </p>

              </div>

              <div className="rounded-xl bg-slate-50 p-5">

                <h3 className="text-sm text-gray-500">
                  Business Type
                </h3>

                <p className="mt-2 text-xl font-semibold">
                  {requirement.fbo?.businessType ?? "N/A"}
                </p>

              </div>

              <div className="rounded-xl bg-slate-50 p-5">

                <h3 className="text-sm text-gray-500">
                  Owner Name
                </h3>

                <p className="mt-2 text-xl font-semibold">
                  {requirement.fbo?.user?.fullName ?? "N/A"}
                </p>

              </div>

              <div className="rounded-xl bg-slate-50 p-5">

                <h3 className="text-sm text-gray-500">
                  Email
                </h3>

                <p className="mt-2 text-xl font-semibold break-all">
                  {requirement.fbo?.user?.email ?? "N/A"}
                </p>

              </div>

              <div className="rounded-xl bg-slate-50 p-5">

                <h3 className="text-sm text-gray-500">
                  Phone Number
                </h3>

                <p className="mt-2 text-xl font-semibold">
                  {requirement.fbo?.phoneNumber ?? "N/A"}
                </p>

              </div>

              <div className="rounded-xl bg-slate-50 p-5">

                <h3 className="text-sm text-gray-500">
                  City
                </h3>

                <p className="mt-2 text-xl font-semibold">
                  {requirement.fbo?.city ?? "N/A"}
                </p>

              </div>

            </div>

            <div className="mt-6 rounded-xl bg-slate-50 p-5">

              <h3 className="text-sm text-gray-500">
                Business Address
              </h3>

              <p className="mt-2 text-lg">
                {requirement.fbo?.address ?? "N/A"}
              </p>

            </div>

          </div>
                    {/* Action Buttons */}

          <div className="flex flex-wrap gap-4">

            <button
              onClick={handleApply}
              className="rounded-xl bg-emerald-600 px-8 py-3 text-lg font-semibold text-white hover:bg-emerald-700"
            >
              Apply Now
            </button>

            <button
              onClick={() => window.history.back()}
              className="rounded-xl bg-slate-800 px-8 py-3 text-lg font-semibold text-white hover:bg-slate-900"
            >
              Back
            </button>

          </div>

        </div>
      </main>
    </>
  );
}