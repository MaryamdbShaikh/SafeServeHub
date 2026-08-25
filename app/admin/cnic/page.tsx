"use client";

import { useEffect, useState } from "react";

type FBO = {
  id: number;
  businessName: string;
  businessType: string;
  city: string;
  address: string;
  phoneNumber: string;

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

export default function AdminCnicPage() {
  const [fbos, setFbos] = useState<FBO[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedFbo, setSelectedFbo] = useState<FBO | null>(null);

  const [processing, setProcessing] = useState(false);
  const [message, setMessage] = useState("");

  const [rejectReason, setRejectReason] = useState("");

  // ==========================================
  // LOAD PENDING CNICs
  // ==========================================

  async function loadPendingCnic() {
    try {
      setLoading(true);
      setMessage("");

      const response = await fetch(
        "/api/admin/cnic/pending",
        {
          method: "GET",
          cache: "no-store",
        }
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(
          result.message ||
            "Failed to load pending CNICs."
        );
      }

      setFbos(result.data || []);
    } catch (error) {
      console.error(error);

      setMessage(
        error instanceof Error
          ? error.message
          : "Failed to load pending CNICs."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadPendingCnic();
  }, []);

  // ==========================================
  // VERIFY CNIC
  // ==========================================

  async function verifyCnic() {
    if (!selectedFbo) return;

    try {
      setProcessing(true);
      setMessage("");

      const response = await fetch(
        "/api/admin/cnic/verify",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            fboId: selectedFbo.id,
            action: "VERIFY",
          }),
        }
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(
          result.message ||
            "Failed to verify CNIC."
        );
      }

      setMessage(
        "CNIC verified successfully."
      );

      setSelectedFbo(null);

      await loadPendingCnic();
    } catch (error) {
      console.error(error);

      setMessage(
        error instanceof Error
          ? error.message
          : "Failed to verify CNIC."
      );
    } finally {
      setProcessing(false);
    }
  }

  // ==========================================
  // REJECT CNIC
  // ==========================================

  async function rejectCnic() {
    if (!selectedFbo) return;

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
        "/api/admin/cnic/verify",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            fboId: selectedFbo.id,
            action: "REJECT",
            reason: rejectReason.trim(),
          }),
        }
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(
          result.message ||
            "Failed to reject CNIC."
        );
      }

      setMessage(
        "CNIC rejected successfully."
      );

      setRejectReason("");
      setSelectedFbo(null);

      await loadPendingCnic();
    } catch (error) {
      console.error(error);

      setMessage(
        error instanceof Error
          ? error.message
          : "Failed to reject CNIC."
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
      <main className="min-h-screen flex items-center justify-center">
        <p className="text-lg">
          Loading pending CNICs...
        </p>
      </main>
    );
  }

  // ==========================================
  // PAGE
  // ==========================================

  return (
    <main className="min-h-screen bg-gray-100 p-8">
      <div className="max-w-7xl mx-auto">

        {/* HEADER */}

        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">
            CNIC Verification
          </h1>

          <p className="text-gray-600 mt-2">
            Review and verify FBO CNIC documents.
          </p>
        </div>

        {/* MESSAGE */}

        {message && (
          <div className="mb-6 rounded-lg bg-white border p-4">
            {message}
          </div>
        )}

        {/* EMPTY STATE */}

        {fbos.length === 0 && (
          <div className="bg-white rounded-xl shadow-sm p-10 text-center">
            <h2 className="text-xl font-semibold text-gray-800">
              No Pending CNICs
            </h2>

            <p className="text-gray-500 mt-2">
              There are currently no FBO CNIC
              documents waiting for verification.
            </p>
          </div>
        )}

        {/* FBO LIST */}

        {fbos.length > 0 && (
          <div className="grid gap-5">
            {fbos.map((fbo) => (
              <div
                key={fbo.id}
                className="bg-white rounded-xl shadow-sm border p-6"
              >
                <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-5">

                  <div>
                    <h2 className="text-xl font-semibold text-gray-900">
                      {fbo.businessName}
                    </h2>

                    <p className="text-gray-600 mt-1">
                      Owner: {fbo.user.fullName}
                    </p>

                    <p className="text-gray-500 text-sm">
                      {fbo.user.email}
                    </p>

                    <p className="text-gray-500 text-sm mt-2">
                      Business Type:{" "}
                      {fbo.businessType}
                    </p>

                    <p className="text-gray-500 text-sm">
                      City: {fbo.city}
                    </p>
                  </div>

                  <button
                    onClick={() =>
                      setSelectedFbo(fbo)
                    }
                    className="px-5 py-3 rounded-lg bg-black text-white hover:bg-gray-800"
                  >
                    Review CNIC
                  </button>

                </div>
              </div>
            ))}
          </div>
        )}

        {/* ======================================
            REVIEW MODAL
        ====================================== */}

        {selectedFbo && (
          <div className="fixed inset-0 bg-black/60 flex items-center justify-center p-5 z-50">

            <div className="bg-white rounded-2xl w-full max-w-5xl max-h-[90vh] overflow-y-auto">

              {/* MODAL HEADER */}

              <div className="p-6 border-b flex items-center justify-between">

                <div>
                  <h2 className="text-2xl font-bold">
                    Review CNIC
                  </h2>

                  <p className="text-gray-500">
                    {selectedFbo.businessName}
                  </p>
                </div>

                <button
                  onClick={() =>
                    setSelectedFbo(null)
                  }
                  className="text-gray-500 hover:text-black text-2xl"
                >
                  ×
                </button>

              </div>

              {/* FBO INFORMATION */}

              <div className="p-6">

                <div className="grid md:grid-cols-2 gap-4 mb-8">

                  <div>
                    <p className="text-sm text-gray-500">
                      Owner
                    </p>

                    <p className="font-medium">
                      {selectedFbo.user.fullName}
                    </p>
                  </div>

                  <div>
                    <p className="text-sm text-gray-500">
                      Email
                    </p>

                    <p className="font-medium">
                      {selectedFbo.user.email}
                    </p>
                  </div>

                  <div>
                    <p className="text-sm text-gray-500">
                      Phone
                    </p>

                    <p className="font-medium">
                      {selectedFbo.phoneNumber}
                    </p>
                  </div>

                  <div>
                    <p className="text-sm text-gray-500">
                      City
                    </p>

                    <p className="font-medium">
                      {selectedFbo.city}
                    </p>
                  </div>

                </div>

                {/* CNIC IMAGES */}

                <h3 className="text-xl font-semibold mb-4">
                  CNIC Documents
                </h3>

                <div className="grid md:grid-cols-2 gap-6">

                  {/* FRONT */}

                  <div>
                    <p className="font-medium mb-2">
                      CNIC Front
                    </p>

                    {selectedFbo.frontUrl ? (
                      <img
                        src={selectedFbo.frontUrl}
                        alt="CNIC Front"
                        className="w-full rounded-xl border object-contain max-h-[400px]"
                      />
                    ) : (
                      <div className="p-8 border rounded-xl text-center text-gray-500">
                        Front image unavailable.
                      </div>
                    )}
                  </div>

                  {/* BACK */}

                  <div>
                    <p className="font-medium mb-2">
                      CNIC Back
                    </p>

                    {selectedFbo.backUrl ? (
                      <img
                        src={selectedFbo.backUrl}
                        alt="CNIC Back"
                        className="w-full rounded-xl border object-contain max-h-[400px]"
                      />
                    ) : (
                      <div className="p-8 border rounded-xl text-center text-gray-500">
                        Back image unavailable.
                      </div>
                    )}
                  </div>

                </div>

                {/* REJECTION REASON */}

                <div className="mt-8">

                  <label className="block font-medium mb-2">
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
                    className="w-full border rounded-lg p-3 min-h-[100px] outline-none focus:ring-2 focus:ring-black"
                  />

                </div>

                {/* ACTIONS */}

                <div className="flex flex-col sm:flex-row gap-3 mt-8">

                  <button
                    onClick={verifyCnic}
                    disabled={processing}
                    className="flex-1 bg-green-600 text-white py-3 rounded-lg hover:bg-green-700 disabled:opacity-50"
                  >
                    {processing
                      ? "Processing..."
                      : "Verify CNIC"}
                  </button>

                  <button
                    onClick={rejectCnic}
                    disabled={processing}
                    className="flex-1 bg-red-600 text-white py-3 rounded-lg hover:bg-red-700 disabled:opacity-50"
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