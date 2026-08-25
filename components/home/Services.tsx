import {
  ClipboardCheck,
  FileCheck,
  FlaskConical,
  Droplets,
  Bug,
  GraduationCap,
  Package,
  ShieldCheck,
} from "lucide-react";

export default function Services() {
  const services = [
    {
      icon: <FlaskConical className="h-10 w-10 text-emerald-600" />,
      title: "Food Testing Expert",
      description:
        "Connect with professionals for food quality and laboratory testing.",
    },
    {
      icon: <ClipboardCheck className="h-10 w-10 text-blue-600" />,
      title: "GMP & GHP Officer",
      description:
        "Get guidance on Good Manufacturing and Good Hygiene Practices.",
    },
    {
      icon: <ShieldCheck className="h-10 w-10 text-purple-600" />,
      title: "HACCP Consultancy",
      description:
        "Develop HACCP plans and ensure food safety compliance.",
    },
    {
      icon: <Bug className="h-10 w-10 text-red-500" />,
      title: "Insect Pest Control Officer",
      description:
        "Find experts for pest prevention and food facility safety.",
    },
    {
      icon: <ClipboardCheck className="h-10 w-10 text-green-600" />,
      title: "Quality Assurance (QA) Officer",
      description:
        "Hire QA professionals to improve food quality systems.",
    },
    {
      icon: <ClipboardCheck className="h-10 w-10 text-orange-500" />,
      title: "Quality Control (QC) Officer",
      description:
        "Connect with QC experts for inspections and quality monitoring.",
    },
    {
      icon: <FlaskConical className="h-10 w-10 text-pink-600" />,
      title: "Research & Development (R&D) Officer",
      description:
        "Work with specialists to develop and improve food products.",
    },
    {
      icon: <Package className="h-10 w-10 text-indigo-600" />,
      title: "Production Officer",
      description:
        "Receive support for efficient and safe food production processes.",
    },
    {
      icon: <ShieldCheck className="h-10 w-10 text-emerald-500" />,
      title: "Food Safety Officer",
      description:
        "Consult certified food safety professionals for regulatory compliance.",
    },
    {
      icon: <Droplets className="h-10 w-10 text-cyan-600" />,
      title: "Environmental Health Officer",
      description:
        "Get assistance with environmental health and workplace safety.",
    },
    {
      icon: <FileCheck className="h-10 w-10 text-violet-600" />,
      title: "Food Industry Consultant",
      description:
        "Find experienced consultants for food business challenges.",
    },
    {
      icon: <GraduationCap className="h-10 w-10 text-lime-600" />,
      title: "Agriculture Officer",
      description:
        "Connect with agriculture professionals for farm-to-food guidance.",
    },
    {
      icon: <GraduationCap className="h-10 w-10 text-yellow-600" />,
      title: "Trainer",
      description:
        "Arrange professional training for food handlers and staff.",
    },
    {
      icon: <FlaskConical className="h-10 w-10 text-rose-600" />,
      title: "Microbiologist",
      description:
        "Get expert microbiological testing and contamination analysis.",
    },
    {
      icon: <FlaskConical className="h-10 w-10 text-amber-600" />,
      title: "Applied Chemist Officer",
      description:
        "Consult experts for chemical analysis, formulation, and quality assurance.",
    },
    {
      icon: <ShieldCheck className="h-10 w-10 text-teal-600" />,
      title: "Halal Certification Officer",
      description:
        "Receive professional guidance for Halal certification and compliance.",
    },
    {
      icon: <Package className="h-10 w-10 text-sky-600" />,
      title: "Supply Chain Management",
      description:
        "Connect with professionals to optimize food supply chain operations and logistics.",
    },
    {
      icon: <FileCheck className="h-10 w-10 text-pink-600" />,
      title: "Marketing Specialist",
      description:
        "Get expert support for branding, marketing, and business growth strategies.",
    },
    {
      icon: <GraduationCap className="h-10 w-10 text-gray-700" />,
      title: "Other Consultant",
      description:
        "Can't find the service you need? Connect with professionals from other food industry specialties.",
    },

    // NEW SERVICE
    {
      icon: <Droplets className="h-10 w-10 text-blue-500" />,
      title: "Dairy",
      description:
        "Connect with dairy industry experts for milk quality, processing, hygiene, and dairy product safety.",
    },
  ];

  return (
   <section id="services" className="bg-white py-24">
      <div className="mx-auto max-w-7xl px-6">

        <div className="mb-16 text-center">
          <h2 className="text-4xl font-bold text-slate-900">
            Food Safety Services
          </h2>

          <p className="mt-4 text-lg text-slate-600">
            Connect with experts for all your food safety requirements.
          </p>
        </div>

        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">

          {services.map((service, index) => (
            <div
              key={index}
              className="rounded-3xl border border-slate-200 bg-white p-7 shadow-sm transition hover:-translate-y-2 hover:shadow-xl"
            >
              <div className="mb-5">
                {service.icon}
              </div>

              <h3 className="mb-3 text-xl font-bold">
                {service.title}
              </h3>

              <p className="leading-7 text-slate-600">
                {service.description}
              </p>
            </div>
          ))}

        </div>
      </div>
    </section>
  );
}