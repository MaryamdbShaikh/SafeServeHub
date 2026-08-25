import Image from "next/image";
import Link from "next/link";

export default function Hero() {
  return (
    <section className="bg-gradient-to-br from-emerald-50 via-white to-slate-100">
      <div className="mx-auto flex min-h-[85vh] max-w-7xl flex-col-reverse items-center justify-between gap-12 px-6 py-16 lg:flex-row">

        {/* Left Side */}
        <div className="max-w-2xl">

          <span className="rounded-full bg-emerald-100 px-4 py-2 text-sm font-semibold text-emerald-700">
            Trusted by Food Businesses
          </span>

          <h1 className="mt-6 text-5xl font-extrabold leading-tight text-slate-900 lg:text-6xl">
            Connecting Food Businesses with Verified Food Safety Experts
          </h1>

          <p className="mt-6 text-lg leading-8 text-slate-600">
            SafeServe Hub helps Food Business Operators connect with QA, QC,
            HACCP, ISO, Audit and Food Safety professionals to solve food
            safety challenges quickly and professionally.
          </p>

          <div className="mt-10 flex flex-wrap gap-4">

            <Link href="/register">
              <button className="rounded-xl bg-emerald-600 px-8 py-4 font-semibold text-white transition hover:bg-emerald-700">
                Get Started
              </button>
            </Link>

            <Link href="/explore-experts">
  <button className="rounded-xl border border-emerald-600 px-8 py-4 font-semibold text-emerald-600 transition hover:bg-emerald-50">
    Explore Experts
  </button>
</Link>

          </div>

          {/* Statistics */}
          <div className="mt-12 grid grid-cols-3 gap-6">

            <div>
              <h2 className="text-3xl font-bold text-emerald-600">500+</h2>
              <p className="text-gray-500">Experts</p>
            </div>

            <div>
              <h2 className="text-3xl font-bold text-emerald-600">1000+</h2>
              <p className="text-gray-500">Businesses</p>
            </div>

            <div>
              <h2 className="text-3xl font-bold text-emerald-600">24/7</h2>
              <p className="text-gray-500">Support</p>
            </div>

          </div>

        </div>

        {/* Right Side */}
        <div className="flex justify-center">
          <Image
            src="/images/hero.svg"
            alt="SafeServe Hub"
            width={600}
            height={600}
            priority
          />
        </div>

      </div>
    </section>
  );
}