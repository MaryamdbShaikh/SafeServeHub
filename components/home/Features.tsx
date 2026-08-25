import {
  ShieldCheck,
  Clock3,
  Users,
  CreditCard,
} from "lucide-react";

export default function Features() {
  const features = [
    {
      icon: <ShieldCheck className="h-10 w-10 text-emerald-600" />,
      title: "Verified Experts",
      description:
        "Every consultant is verified before joining the platform, ensuring reliable and professional guidance.",
    },
    {
      icon: <Clock3 className="h-10 w-10 text-blue-600" />,
      title: "Fast Responses",
      description:
        "Post your requirement and receive responses from experts quickly without endless searching.",
    },
    {
      icon: <Users className="h-10 w-10 text-orange-500" />,
      title: "Professional Network",
      description:
        "Access QA, QC, HACCP, ISO 22000, GMP, GHP, Audit and Food Safety specialists in one place.",
    },
    {
      icon: <CreditCard className="h-10 w-10 text-purple-600" />,
      title: "Secure Payments",
      description:
        "Hire experts confidently with secure payments and complete transparency.",
    },
  ];

  return (
    <section id="features" className="bg-white py-24">
      <div className="mx-auto max-w-7xl px-6">

        <div className="mb-16 text-center">
          <h2 className="text-4xl font-bold text-slate-900">
            Why Choose SafeServe Hub?
          </h2>

          <p className="mx-auto mt-4 max-w-2xl text-lg text-slate-600">
            Everything you need to connect with trusted food safety professionals.
          </p>
        </div>

        <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-4">

          {features.map((feature, index) => (
            <div
              key={index}
              className="rounded-3xl border border-slate-200 bg-white p-8 shadow-sm transition duration-300 hover:-translate-y-2 hover:shadow-2xl"
            >
              <div className="mb-6">{feature.icon}</div>

              <h3 className="mb-4 text-xl font-bold text-slate-900">
                {feature.title}
              </h3>

              <p className="leading-7 text-slate-600">
                {feature.description}
              </p>
            </div>
          ))}

        </div>

      </div>
    </section>
  );
}