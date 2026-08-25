"use client";

import Navbar from "@/components/layout/Navbar";
import NotificationBell from "@/components/notifications/NotificationBell";
import LogoutButton from "@/components/auth/LogoutButton";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

export default function ExpertDashboard() {
  const router = useRouter();

  const [requirements, setRequirements] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [checkingAuth, setCheckingAuth] = useState(true);

  // CNIC states
  const [cnicFront, setCnicFront] = useState<File | null>(null);
  const [cnicBack, setCnicBack] = useState<File | null>(null);

  const [uploadingFront, setUploadingFront] = useState(false);
  const [uploadingBack, setUploadingBack] = useState(false);

  const [cnicMessage, setCnicMessage] = useState("");
const [cnicStatus, setCnicStatus] = useState<
  "NOT_UPLOADED" | "PENDING" | "VERIFIED" | "REJECTED"
>("NOT_UPLOADED");

const [cnicReason, setCnicReason] = useState<string | null>(null);
const [hasCnicFront, setHasCnicFront] = useState(false);
const [hasCnicBack, setHasCnicBack] = useState(false);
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

    // Only Expert users can access Expert Dashboard
    if (!user || !user.id || user.role !== "EXPERT") {
      router.replace("/login");
      return;
    }

    setCheckingAuth(false);
loadCnicStatus(user.id);
    async function loadRequirements() {
      try {
        const response = await fetch("/api/expert/cnic/status", {
  cache: "no-store",
});

        if (!response.ok) {
          throw new Error("Failed to load requirements.");
        }

        const data = await response.json();

        setRequirements(data.requirements || []);
      } catch (error) {
        console.error("EXPERT DASHBOARD ERROR:", error);
      } finally {
        setLoading(false);
      }
    }

    loadRequirements();
  }, [router]);

  // ==============================
  // CNIC UPLOAD
  // ==============================
async function loadCnicStatus(userId: number) {
  try {
    const response = await fetch(
      `/api/expert/cnic/status?userId=${userId}`,
      {
        cache: "no-store",
      }
    );

    const data = await response.json();

    if (!response.ok || !data.success) {
      throw new Error(
        data.message || "Failed to load CNIC status."
      );
    }

    setCnicStatus(data.data.status);
    setCnicReason(data.data.reason);
    setHasCnicFront(data.data.hasFront);
    setHasCnicBack(data.data.hasBack);
  } catch (error) {
    console.error("CNIC STATUS ERROR:", error);
  }
}
  async function uploadCnic(
    file: File | null,
    side: "front" | "back"
  ) {
    if (!file) {
      setCnicMessage(
        `Please select the CNIC ${side} image first.`
      );
      return;
    }

    // Validate file type
    if (
      ![
        "image/jpeg",
        "image/png",
        "image/webp",
      ].includes(file.type)
    ) {
      setCnicMessage(
        "Only JPG, PNG, and WebP images are allowed."
      );
      return;
    }

    // Validate file size
    if (file.size > 5 * 1024 * 1024) {
      setCnicMessage(
        "CNIC image must be 5 MB or smaller."
      );
      return;
    }

    const userString = localStorage.getItem("user");

    if (!userString) {
      router.replace("/login");
      return;
    }

    let user: any;

    try {
      user = JSON.parse(userString);
    } catch {
      localStorage.removeItem("user");
      router.replace("/login");
      return;
    }

    if (!user?.id || user.role !== "EXPERT") {
      router.replace("/login");
      return;
    }

    const formData = new FormData();

    
    formData.append("side", side);
    formData.append("file", file);

    try {
      if (side === "front") {
        setUploadingFront(true);
      } else {
        setUploadingBack(true);
      }

      setCnicMessage("");

      const response = await fetch(
        "/api/cnic/upload",
        {
          method: "POST",
          body: formData,
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "CNIC upload failed."
        );
      }

      setCnicMessage(
        `CNIC ${side} uploaded successfully. Verification is pending.`
      );

      // Clear selected file after successful upload
      if (side === "front") {
        setCnicFront(null);
      } else {
        setCnicBack(null);
      }
      await loadCnicStatus(user.id);
    } catch (error) {
      console.error(
        "CNIC UPLOAD ERROR:",
        error
      );

      setCnicMessage(
        error instanceof Error
          ? error.message
          : "Failed to upload CNIC."
      );
    } finally {
      if (side === "front") {
        setUploadingFront(false);
      } else {
        setUploadingBack(false);
      }
    }
  }

  // Prevent dashboard from flashing before authentication check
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

          {/* ==============================
              DASHBOARD HEADER
          ============================== */}

          <div className="mb-8 flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-800">
                Expert Dashboard
              </h1>

              <p className="mt-1 text-gray-500">
                Manage your expert activities and applications.
              </p>
            </div>

            <div className="flex items-center gap-4">
              <NotificationBell />
              <LogoutButton />
            </div>
          </div>

          {/* ==============================
              WELCOME SECTION
          ============================== */}

          <div className="mb-8 rounded-3xl bg-emerald-600 p-8 text-white">
            <h1 className="text-4xl font-bold">
              Welcome Back 👋
            </h1>

            <p className="mt-2 text-lg text-emerald-100">
              Browse food business requirements and
              connect with Food Business Operators.
            </p>
          </div>

          {/* ==============================
              STATISTICS
          ============================== */}

          <div className="grid gap-6 md:grid-cols-3">

            <div className="rounded-2xl bg-white p-6 shadow">
              <h3 className="text-gray-500">
                Available Requirements
              </h3>

              <p className="mt-3 text-4xl font-bold">
                {requirements.length}
              </p>
            </div>

            <div className="rounded-2xl bg-white p-6 shadow">
              <h3 className="text-gray-500">
                Applications Sent
              </h3>

              <p className="mt-3 text-4xl font-bold">
                0
              </p>
            </div>

            <div className="rounded-2xl bg-white p-6 shadow">
              <h3 className="text-gray-500">
                Hired Projects
              </h3>

              <p className="mt-3 text-4xl font-bold">
                0
              </p>
            </div>

          </div>

          {/* ==============================
              CNIC VERIFICATION
          ============================== */}

          <div className="mt-10 rounded-3xl bg-white p-8 shadow">

            <div className="mb-6">
              <h2 className="text-3xl font-bold text-gray-800">
                CNIC Verification
              </h2>

              <p className="mt-2 text-gray-500">
                Upload clear images of both sides of your
                CNIC for verification.
              </p>
              {cnicStatus === "VERIFIED" && (
  <div className="mt-4 rounded-xl border border-green-200 bg-green-50 p-4">
    <p className="font-semibold text-green-700">
      ✓ CNIC Verified
    </p>

    <p className="mt-1 text-sm text-green-600">
      Your CNIC has been successfully verified.
    </p>
  </div>
)}

{cnicStatus === "PENDING" && (
  <div className="mt-4 rounded-xl border border-yellow-200 bg-yellow-50 p-4">
    <p className="font-semibold text-yellow-700">
      ⏳ Verification Pending
    </p>

    <p className="mt-1 text-sm text-yellow-600">
      Your CNIC has been uploaded and is waiting for admin verification.
    </p>
  </div>
)}

{cnicStatus === "REJECTED" && (
  <div className="mt-4 rounded-xl border border-red-200 bg-red-50 p-4">
    <p className="font-semibold text-red-700">
      ✕ CNIC Rejected
    </p>

    {cnicReason && (
      <p className="mt-1 text-sm text-red-600">
        Reason: {cnicReason}
      </p>
    )}

    <p className="mt-2 text-sm text-red-600">
      Please upload the corrected CNIC images.
    </p>
  </div>
)}
            </div>

            <div className="grid gap-6 md:grid-cols-2">

              {/* ==============================
                  CNIC FRONT
              ============================== */}

              <div className="rounded-2xl border-2 border-dashed border-gray-300 p-6">

                <h3 className="text-xl font-bold text-gray-800">
                  CNIC Front
                </h3>

                <p className="mt-1 text-sm text-gray-500">
                  Upload the front side of your CNIC.
                </p>

                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  className="mt-5 block w-full text-sm text-gray-600"
                  onChange={(e) => {
                    setCnicFront(
                      e.target.files?.[0] || null
                    );
                    setCnicMessage("");
                  }}
                />

                {cnicFront && (
                  <p className="mt-3 text-sm text-emerald-600">
                    Selected: {cnicFront.name}
                  </p>
                )}

                <button
                  type="button"
                  disabled={
                    !cnicFront ||
                    uploadingFront
                  }
                  onClick={() =>
                    uploadCnic(
                      cnicFront,
                      "front"
                    )
                  }
                  className="mt-5 rounded-xl bg-emerald-600 px-6 py-3 font-semibold text-white hover:bg-emerald-700 disabled:cursor-not-allowed disabled:bg-gray-400"
                >
                  {uploadingFront
                    ? "Uploading..."
                    : "Upload Front"}
                </button>

              </div>

              {/* ==============================
                  CNIC BACK
              ============================== */}

              <div className="rounded-2xl border-2 border-dashed border-gray-300 p-6">

                <h3 className="text-xl font-bold text-gray-800">
                  CNIC Back
                </h3>

                <p className="mt-1 text-sm text-gray-500">
                  Upload the back side of your CNIC.
                </p>

                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  className="mt-5 block w-full text-sm text-gray-600"
                  onChange={(e) => {
                    setCnicBack(
                      e.target.files?.[0] || null
                    );
                    setCnicMessage("");
                  }}
                />

                {cnicBack && (
                  <p className="mt-3 text-sm text-emerald-600">
                    Selected: {cnicBack.name}
                  </p>
                )}

                <button
                  type="button"
                  disabled={
                    !cnicBack ||
                    uploadingBack
                  }
                  onClick={() =>
                    uploadCnic(
                      cnicBack,
                      "back"
                    )
                  }
                  className="mt-5 rounded-xl bg-emerald-600 px-6 py-3 font-semibold text-white hover:bg-emerald-700 disabled:cursor-not-allowed disabled:bg-gray-400"
                >
                  {uploadingBack
                    ? "Uploading..."
                    : "Upload Back"}
                </button>

              </div>

            </div>

            {/* ==============================
                MESSAGE
            ============================== */}

            {cnicMessage && (
              <div className="mt-6 rounded-xl bg-slate-100 p-4 text-sm font-medium text-gray-700">
                {cnicMessage}
              </div>
            )}

            <p className="mt-5 text-sm text-gray-500">
              Accepted formats: JPG, PNG, WebP ·
              Maximum size: 5 MB
            </p>

          </div>

          {/* ==============================
              PROFILE BUTTON
          ============================== */}

          <div className="mt-10">
            <Link href="/expert/edit-profile">
              <button
                type="button"
                className="rounded-xl bg-blue-600 px-6 py-3 font-semibold text-white hover:bg-blue-700"
              >
                Edit Profile
              </button>
            </Link>
          </div>

          {/* ==============================
              REQUIREMENTS
          ============================== */}

          <div className="mt-12 rounded-3xl bg-white p-8 shadow">

            <h2 className="mb-6 text-3xl font-bold">
              Latest Requirements
            </h2>

            {loading ? (

              <div className="py-10 text-center text-lg">
                Loading requirements...
              </div>

            ) : requirements.length === 0 ? (

              <div className="rounded-xl border border-dashed border-gray-300 p-10 text-center">

                <h3 className="text-2xl font-semibold">
                  No Requirements Available
                </h3>

                <p className="mt-3 text-gray-500">
                  Check back later for new requirements.
                </p>

              </div>

            ) : (

              <div className="space-y-5">

                {requirements.map(
                  (req: any) => (

                    <div
                      key={req.id}
                      className="rounded-xl border p-6"
                    >

                      <div className="flex items-start justify-between">

                        <div>

                          <h3 className="text-2xl font-bold">
                            {req.title}
                          </h3>

                          <p className="mt-1 text-emerald-600">
                            {req.category}
                          </p>

                        </div>

                        <span className="rounded-full bg-emerald-100 px-4 py-1 text-sm font-semibold text-emerald-700">
                          Open
                        </span>

                      </div>

                      <p className="mt-4 text-gray-700">
                        {req.description}
                      </p>

                      <div className="mt-5 grid gap-3 md:grid-cols-2">

                        <p>
                          <strong>
                            Budget:
                          </strong>{" "}
                          {req.budget ??
                            "Not Specified"}
                        </p>

                        <p>
                          <strong>
                            Deadline:
                          </strong>{" "}
                          {req.deadline
                            ? new Date(
                                req.deadline
                              ).toLocaleDateString()
                            : "Not Specified"}
                        </p>

                        <p>
                          <strong>
                            Business:
                          </strong>{" "}
                          {req.fbo?.businessName ??
                            "N/A"}
                        </p>

                        <p>
                          <strong>
                            City:
                          </strong>{" "}
                          {req.fbo?.city ??
                            "N/A"}
                        </p>

                      </div>

                      <div className="mt-6 flex gap-3">

                        <Link
                          href={`/expert/requirement/${req.id}`}
                        >
                          <button
                            type="button"
                            className="rounded-lg bg-slate-800 px-5 py-2 text-white hover:bg-slate-900"
                          >
                            View Details
                          </button>
                        </Link>

                        <button
                          type="button"
                          className="rounded-lg bg-emerald-600 px-5 py-2 text-white hover:bg-emerald-700"
                        >
                          Apply
                        </button>

                      </div>

                    </div>

                  )
                )}

              </div>

            )}

          </div>

        </div>
      </main>
    </>
  );
}