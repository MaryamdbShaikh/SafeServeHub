import { Star } from "lucide-react";

export default function Testimonials() {
  const testimonials = [
    {
      name: "Ahmed Khan",
      role: "Restaurant Owner",
      text: "SafeServe Hub helped us connect with an experienced HACCP consultant. The entire process was smooth and professional.",
    },
    {
      name: "Sarah Ali",
      role: "Food Safety Expert",
      text: "The platform made it easy to find clients looking for food safety consulting. It's simple and well organized.",
    },
    {
      name: "Usman Tariq",
      role: "Bakery Owner",
      text: "We found an ISO 22000 expert within days. It saved us a lot of time compared to searching on our own.",
    },
  ];

  return (
    <section className="bg-slate-50 py-24">
      <div className="mx-auto max-w-7xl px-6">

        <div className="mb-16 text-center">
          <h2 className="text-4xl font-bold text-slate-900">
            What Our Users Say
          </h2>

          <p className="mt-4 text-lg text-slate-600">
            Helping food businesses connect with trusted professionals.
          </p>
        </div>

        <div className="grid gap-8 md:grid-cols-3">
          {testimonials.map((item, index) => (
            <div
              key={index}
              className="rounded-3xl bg-white p-8 shadow-md transition hover:-translate-y-2 hover:shadow-xl"
            >
              <div className="mb-4 flex">
                {[...Array(5)].map((_, i) => (
                  <Star
                    key={i}
                    className="h-5 w-5 fill-yellow-400 text-yellow-400"
                  />
                ))}
              </div>

              <p className="mb-6 leading-7 text-slate-600">
                "{item.text}"
              </p>

              <h3 className="font-bold text-slate-900">
                {item.name}
              </h3>

              <p className="text-sm text-slate-500">
                {item.role}
              </p>
            </div>
          ))}
        </div>

      </div>
    </section>
  );
}