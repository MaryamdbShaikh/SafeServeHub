import { UserPlus, FileText, MessageSquare, Handshake } from "lucide-react";

export default function HowItWorks() {
  const steps = [
    {
      icon: <UserPlus className="h-12 w-12 text-emerald-600" />,
      title: "1. Create an Account",
      description:
        "Register as a Food Business Operator (FBO) or a Food Safety Expert.",
    },
    {
      icon: <FileText className="h-12 w-12 text-blue-600" />,
      title: "2. Post Your Requirement",
      description:
        "Describe your food safety issue, audit, certification, or consulting need.",
    },
    {
      icon: <MessageSquare className="h-12 w-12 text-orange-500" />,
      title: "3. Receive Expert Responses",
      description:
        "Verified experts review your request and send their proposals.",
    },
    {
      icon: <Handshake className="h-12 w-12 text-purple-600" />,
      title: "4. Hire & Collaborate",
      description:
        "Choose the best expert, communicate, and complete your project securely.",
    },
  ];

  return (
    <section className="bg-slate-50 py-24">
      <div className="mx-auto max-w-7xl px-6">

        <div className="mb-16 text-center">
          <h2 className="text-4xl font-bold text-slate-900">
            How SafeServe Hub Works
          </h2>

          <p className="mt-4 text-lg text-slate-600">
            Get professional food safety support in four simple steps.
          </p>
        </div>

        <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-4">
          {steps.map((step, index) => (
            <div
              key={index}
              className="rounded-3xl bg-white p-8 shadow-md transition hover:-translate-y-2 hover:shadow-xl"
            >
              <div className="mb-6">{step.icon}</div>

              <h3 className="mb-4 text-xl font-bold">
                {step.title}
              </h3>

              <p className="text-slate-600 leading-7">
                {step.description}
              </p>
            </div>
          ))}
        </div>

      </div>
    </section>
  );
}