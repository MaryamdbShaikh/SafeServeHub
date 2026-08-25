"use client";

import { useEffect, useState } from "react";

type Expert = {
  id: number;

  currentPosition: string;
  prc: string;
  cnic: string;
  domicile: string;
  bio: string;
  phoneNumber: string;

  achievements: string;
  experience: string;
  education: string;
  certifications: string;
  skills: string;
  courses: string;

  cnicFrontKey: string | null;
  cnicBackKey: string | null;

  cnicVerificationStatus: string;
  cnicVerificationReason: string | null;
  cnicVerifiedAt: string | null;

  frontUrl: string | null;
  backUrl: string | null;

  user: {
    id: number;
    fullName: string;
    email: string;
  };
};

export default function AdminExpertCnicPage() {
  const [experts, setExperts] = useState<Expert[]>([]);
  const [loading, setLoading] = useState(true);

  const [selectedExpert, setSelectedExpert] =
    useState<Expert | null>(null);

  const [processing, setProcessing] =
    useState(false);

  const [message, setMessage] = useState("");

  const [rejectReason, setRejectReason] =
    useState("");

  // ==========================================
  // LOAD PENDING EXPERT CNICs
  // ==========================================

  async function loadPendingCnic() {
    try {
      setLoading(true);
      setMessage("");

      const response = await fetch(
        "/api/admin/expert-cnic/pending",
        {
          method: "GET",
          cache: "no-store",
        }
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(
          result.message ||
            "Failed to load pending Expert CNICs."
        );
      }

      setExperts(result.data || []);
    } catch (error) {
      console.error(
        "LOAD EXPERT CNIC ERROR:",
        error
      );

      setMessage(
        error instanceof Error
          ? error.message
          : "Failed to load pending Expert CNICs."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadPendingCnic();
  }, []);

  // ==========================================
  // VERIFY EXPERT CNIC
  // ==========================================

  async function verifyCnic() {
    if (!selectedExpert) return;

    try {
      setProcessing(true);
      setMessage("");

      const response = await fetch(
        "/api/admin/expert-cnic/verify",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            expertId: selectedExpert.id,
            action: "VERIFY",
          }),
        }
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(
          result.message ||
            "Failed to verify Expert CNIC."
        );
      }

      setMessage(
        "Expert CNIC verified successfully."
      );

      setSelectedExpert(null);

      await loadPendingCnic();
    } catch (error) {
      console.error(
        "VERIFY EXPERT CNIC ERROR:",
        error
      );

      setMessage(
        error instanceof Error
          ? error.message
          : "Failed to verify Expert CNIC."
      );
    } finally {
      setProcessing(false);
    }
  }

  // ==========================================
  // REJECT EXPERT CNIC
  // ==========================================

  async function rejectCnic() {
    if (!selectedExpert) return;

    if (!rejectReason.trim()) {
      setMessage(
        "Please enter a rejection reason."
      );
      return;
    }

    try {
      setProcessing(true);
      setMessage("");

      const response = await fetch(
        "/api/admin/expert-cnic/verify",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            expertId: selectedExpert.id,
            action: "REJECT",
            reason: rejectReason.trim(),
          }),
        }
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(
          result.message ||
            "Failed to reject Expert CNIC."
        );
      }

      setMessage(
        "Expert CNIC rejected successfully."
      );

      setRejectReason("");
      setSelectedExpert(null);

      await loadPendingCnic();
    } catch (error) {
      console.error(
        "REJECT EXPERT CNIC ERROR:",
        error
      );

      setMessage(
        error instanceof Error
          ? error.message
          : "Failed to reject Expert CNIC."
      );
    } finally {
      setProcessing(false);
    }
  }

  // ==========================================
  // LOADING
  // ==========================================

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-gray-100">
        <p className="text-lg text-gray-700">
          Loading pending Expert CNICs...
        </p>
      </main>
    );
  }

  // ==========================================
  // PAGE
  // ==========================================

  return (
    <main className="min-h-screen bg-gray-100 p-8">
      <div className="mx-auto max-w-7xl">

        {/* HEADER */}

        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">
            Expert CNIC Verification
          </h1>

          <p className="mt-2 text-gray-600">
            Review and verify CNIC documents submitted
            by Experts.
          </p>
        </div>

        {/* MESSAGE */}

        {message && (
          <div className="mb-6 rounded-lg border bg-white p-4 text-gray-800">
            {message}
          </div>
        )}

        {/* EMPTY STATE */}

        {experts.length === 0 && (
          <div className="rounded-xl bg-white p-10 text-center shadow-sm">
            <h2 className="text-xl font-semibold text-gray-800">
              No Pending Expert CNICs
            </h2>

            <p className="mt-2 text-gray-500">
              There are currently no Expert CNIC
              documents waiting for verification.
            </p>
          </div>
        )}

        {/* EXPERT LIST */}

        {experts.length > 0 && (
          <div className="grid gap-5">
            {experts.map((expert) => (
              <div
                key={expert.id}
                className="rounded-xl border bg-white p-6 shadow-sm"
              >
                <div className="flex flex-col gap-5 md:flex-row md:items-center md:justify-between">

                  <div>
                    <h2 className="text-xl font-semibold text-gray-900">
                      {expert.user.fullName}
                    </h2>

                    <p className="mt-1 text-gray-600">
                      {expert.user.email}
                    </p>

                    <p className="mt-2 text-sm text-gray-500">
                      Position:{" "}
                      {expert.currentPosition}
                    </p>

                    <p className="text-sm text-gray-500">
                      Phone: {expert.phoneNumber}
                    </p>

                    <p className="text-sm text-gray-500">
                      Domicile: {expert.domicile}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      setSelectedExpert(expert)
                    }
                    className="rounded-lg bg-black px-5 py-3 text-white hover:bg-gray-800"
                  >
                    Review CNIC
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* REVIEW MODAL */}

        {selectedExpert && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-5">

            <div className="max-h-[90vh] w-full max-w-6xl overflow-y-auto rounded-2xl bg-white">

              {/* MODAL HEADER */}

              <div className="flex items-center justify-between border-b p-6">

                <div>
                  <h2 className="text-2xl font-bold">
                    Review Expert CNIC
                  </h2>

                  <p className="text-gray-500">
                    {selectedExpert.user.fullName}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setSelectedExpert(null);
                    setRejectReason("");
                  }}
                  className="text-2xl text-gray-500 hover:text-black"
                >
                  ×
                </button>

              </div>

              <div className="p-6">

                {/* EXPERT INFORMATION */}

                <h3 className="mb-4 text-xl font-semibold">
                  Expert Information
                </h3>

                <div className="mb-8 grid gap-4 md:grid-cols-2">

                  <div>
                    <p className="text-sm text-gray-500">
                      Full Name
                    </p>

                    <p className="font-medium">
                      {selectedExpert.user.fullName}
                    </p>
                  </div>

                  <div>
                    <p className="text-sm text-gray-500">
                      Email
                    </p>

                    <p className="font-medium">
                      {selectedExpert.user.email}
                    </p>
                  </div>

                  <div>
                    <p className="text-sm text-gray-500">
                      Current Position
                    </p>

                    <p className="font-medium">
                      {selectedExpert.currentPosition}
                    </p>
                  </div>

                  <div>
                    <p className="text-sm text-gray-500">
                      Phone
                    </p>

                    <p className="font-medium">
                      {selectedExpert.phoneNumber}
                    </p>
                  </div>

                  <div>
                    <p className="text-sm text-gray-500">
                      PRC
                    </p>

                    <p className="font-medium">
                      {selectedExpert.prc}
                    </p>
                  </div>

                  <div>
                    <p className="text-sm text-gray-500">
                      Domicile
                    </p>

                    <p className="font-medium">
                      {selectedExpert.domicile}
                    </p>
                  </div>

                  <div className="md:col-span-2">
                    <p className="text-sm text-gray-500">
                      Experience
                    </p>

                    <p className="font-medium">
                      {selectedExpert.experience}
                    </p>
                  </div>

                  <div className="md:col-span-2">
                    <p className="text-sm text-gray-500">
                      Education
                    </p>

                    <p className="font-medium">
                      {selectedExpert.education}
                    </p>
                  </div>

                  <div className="md:col-span-2">
                    <p className="text-sm text-gray-500">
                      Certifications
                    </p>

                    <p className="font-medium">
                      {selectedExpert.certifications}
                    </p>
                  </div>

                  <div className="md:col-span-2">
                    <p className="text-sm text-gray-500">
                      Skills
                    </p>

                    <p className="font-medium">
                      {selectedExpert.skills}
                    </p>
                  </div>

                </div>

                {/* CNIC DOCUMENTS */}

                <h3 className="mb-4 text-xl font-semibold">
                  CNIC Documents
                </h3>

                <div className="grid gap-6 md:grid-cols-2">

                  {/* FRONT */}

                  <div>
                    <p className="mb-2 font-medium">
                      CNIC Front
                    </p>

                    {selectedExpert.frontUrl ? (
                      <img
                        src={selectedExpert.frontUrl}
                        alt="Expert CNIC Front"
                        className="max-h-[450px] w-full rounded-xl border object-contain"
                      />
                    ) : (
                      <div className="rounded-xl border p-8 text-center text-gray-500">
                        Front image unavailable.
                      </div>
                    )}
                  </div>

                  {/* BACK */}

                  <div>
                    <p className="mb-2 font-medium">
                      CNIC Back
                    </p>

                    {selectedExpert.backUrl ? (
                      <img
                        src={selectedExpert.backUrl}
                        alt="Expert CNIC Back"
                        className="max-h-[450px] w-full rounded-xl border object-contain"
                      />
                    ) : (
                      <div className="rounded-xl border p-8 text-center text-gray-500">
                        Back image unavailable.
                      </div>
                    )}
                  </div>

                </div>

                {/* REJECTION REASON */}

                <div className="mt-8">
                  <label className="mb-2 block font-medium">
                    Rejection Reason
                  </label>

                  <textarea
                    value={rejectReason}
                    onChange={(e) =>
                      setRejectReason(
                        e.target.value
                      )
                    }
                    placeholder="Enter reason only if you want to reject this CNIC..."
                    className="min-h-[100px] w-full rounded-lg border p-3 outline-none focus:ring-2 focus:ring-black"
                  />
                </div>

                {/* ACTION BUTTONS */}

                <div className="mt-8 flex flex-col gap-3 sm:flex-row">

                  <button
                    type="button"
                    onClick={verifyCnic}
                    disabled={processing}
                    className="flex-1 rounded-lg bg-green-600 py-3 text-white hover:bg-green-700 disabled:opacity-50"
                  >
                    {processing
                      ? "Processing..."
                      : "Verify CNIC"}
                  </button>

                  <button
                    type="button"
                    onClick={rejectCnic}
                    disabled={processing}
                    className="flex-1 rounded-lg bg-red-600 py-3 text-white hover:bg-red-700 disabled:opacity-50"
                  >
                    {processing
                      ? "Processing..."
                      : "Reject CNIC"}
                  </button>

                </div>

              </div>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}