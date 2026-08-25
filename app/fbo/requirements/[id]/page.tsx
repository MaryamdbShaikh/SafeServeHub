"use client";

import Navbar from "@/components/layout/Navbar";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";

export default function RequirementDetails() {
  const { id } = useParams();

  const [requirement, setRequirement] = useState<any>(null);

  useEffect(() => {
    async function loadRequirement() {
      const response = await fetch(`/api/requirements/${id}`);

      const data = await response.json();

      setRequirement(data);
    }

    loadRequirement();
  }, [id]);

  if (!requirement) {
    return (
      <>
        <Navbar />

        <main className="min-h-screen flex items-center justify-center">
          <h1 className="text-2xl font-bold">
            Loading...
          </h1>
        </main>
      </>
    );
  }

  return (
    <>
      <Navbar />

      <main className="min-h-screen bg-slate-100 p-10">

        <div className="mx-auto max-w-4xl rounded-3xl bg-white p-10 shadow">

          <div className="flex items-center justify-between">

            <h1 className="text-4xl font-bold">
              Requirement Details
            </h1>

            <Link href="/fbo/dashboard">
              <button className="rounded-lg border px-5 py-2">
                Back
              </button>
            </Link>

          </div>

          <div className="mt-10 space-y-6">

            <div>
              <h2 className="font-semibold text-gray-500">
                Title
              </h2>

              <p className="text-xl">
                {requirement.title}
              </p>
            </div>

            <div>
              <h2 className="font-semibold text-gray-500">
                Category
              </h2>

              <p>
                {requirement.category}
              </p>
            </div>

            <div>
              <h2 className="font-semibold text-gray-500">
                Description
              </h2>

              <p>
                {requirement.description}
              </p>
            </div>

            <div>
              <h2 className="font-semibold text-gray-500">
                Budget
              </h2>

              <p>
                {requirement.budget ?? "Not specified"}
              </p>
            </div>

            <div>
              <h2 className="font-semibold text-gray-500">
                Deadline
              </h2>

              <p>
                {requirement.deadline
                  ? new Date(
                      requirement.deadline
                    ).toLocaleDateString()
                  : "No deadline"}
              </p>
            </div>

            <div>
              <h2 className="font-semibold text-gray-500">
                Posted On
              </h2>

              <p>
                {new Date(
                  requirement.createdAt
                ).toLocaleString()}
              </p>
            </div>

            <div>
              <h2 className="font-semibold text-gray-500">
                Business Name
              </h2>

              <p>
                {requirement.fbo.businessName}
              </p>
            </div>

            <div>
              <h2 className="font-semibold text-gray-500">
                City
              </h2>

              <p>
                {requirement.fbo.city}
              </p>
            </div>

            <div>
              <h2 className="font-semibold text-gray-500">
                Phone
              </h2>

              <p>
                {requirement.fbo.phoneNumber}
              </p>
            </div>

          </div>

        </div>

      </main>
    </>
  );
}