import Link from "next/link";
export default function DashboardPage() {
 
    return (
    <main className="min-h-screen bg-slate-100">

      {/* Top Bar */}
      <header className="flex items-center justify-between bg-white px-8 py-5 shadow">
        <Link
  href="/"
  className="text-2xl font-bold text-emerald-600"
>
  SafeServe Hub
</Link>

        <button className="rounded-lg bg-red-500 px-4 py-2 text-white">
          Logout
        </button>
      </header>

      <div className="flex">

        {/* Sidebar */}
        <aside className="min-h-screen w-64 bg-slate-900 p-6 text-white">

          <h2 className="mb-8 text-xl font-bold">
            Dashboard
          </h2>

          <ul className="space-y-5">

            <li>🏠 Dashboard</li>

            <li>📄 My Requirements</li>

            <li>👨‍💼 Experts</li>

            <li>💬 Messages</li>

            <li>💳 Payments</li>

            <li>⚙ Settings</li>

          </ul>

        </aside>

        {/* Main Area */}

        <section className="flex-1 p-10">

          <h2 className="mb-8 text-4xl font-bold">
            Welcome, Maryam 👋
          </h2>

          <div className="grid gap-6 md:grid-cols-3">

            <div className="rounded-2xl bg-white p-8 shadow">
              <h3 className="text-lg font-semibold">
                Total Requirements
              </h3>

              <p className="mt-5 text-5xl font-bold text-emerald-600">
                0
              </p>
            </div>

            <div className="rounded-2xl bg-white p-8 shadow">
              <h3 className="text-lg font-semibold">
                Active Experts
              </h3>

              <p className="mt-5 text-5xl font-bold text-blue-600">
                0
              </p>
            </div>

            <div className="rounded-2xl bg-white p-8 shadow">
              <h3 className="text-lg font-semibold">
                Messages
              </h3>

              <p className="mt-5 text-5xl font-bold text-orange-500">
                0
              </p>
            </div>

          </div>

        </section>

      </div>

    </main>
  );
}