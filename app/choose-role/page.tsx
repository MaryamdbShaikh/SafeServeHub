import Navbar from "@/components/layout/Navbar";
import Link from "next/link";

export default function ChooseRolePage() {
  return (
    <>
      <Navbar />

      <main className="min-h-screen bg-slate-100 flex items-center justify-center p-8">
        <div className="w-full max-w-5xl">

          <h1 className="mb-3 text-center text-4xl font-bold">
            Choose Your Role
          </h1>

          <p className="mb-12 text-center text-gray-500">
            Select how you want to use SafeServe Hub
          </p>

          <div className="grid gap-8 md:grid-cols-2">

            {/* FBO Card */}
            <div className="rounded-2xl bg-white p-8 shadow-lg transition hover:-translate-y-2 hover:shadow-xl">

              <h2 className="mb-4 text-2xl font-bold">
                Food Business Operator (FBO)
              </h2>

              <p className="mb-6 text-gray-600 leading-7">
                Register your food business, post requirements, connect with
                verified food safety experts, and manage your projects.
              </p>

              <Link href="/fbo-profile">
                <button className="w-full rounded-lg bg-emerald-600 py-3 font-semibold text-white transition hover:bg-emerald-700">
                  Continue as FBO
                </button>
              </Link>

            </div>

            {/* Expert Card */}
            <div className="rounded-2xl bg-white p-8 shadow-lg transition hover:-translate-y-2 hover:shadow-xl">

              <h2 className="mb-4 text-2xl font-bold">
                Food Safety Expert
              </h2>

              <p className="mb-6 text-gray-600 leading-7">
                Offer consulting, audits, QA, QC, HACCP, food testing,
                training, and other professional services.
              </p>

              <Link href="/expert/profile">
                <button className="w-full rounded-lg bg-slate-900 py-3 font-semibold text-white transition hover:bg-slate-800">
                  Continue as Expert
                </button>
              </Link>

            </div>

          </div>

        </div>
      </main>
    </>
  );
}