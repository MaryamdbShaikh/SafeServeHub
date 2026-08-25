"use client";

import Navbar from "@/components/layout/Navbar";
import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";

export default function PostRequirementPage() {
  const router = useRouter();

  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("");
  const [otherCategory, setOtherCategory] = useState("");
  const [description, setDescription] = useState("");
  const [budget, setBudget] = useState("");
  const [deadline, setDeadline] = useState("");

  const categories = [
    "Food Testing",
    "GMP & GHP Officer",
    "HACCP Consultancy",
    "Pest Control Officer",
    "Quality Assurance (QA) Officer",
    "Quality Control (QC) Officer",
    "Research & Development (R&D) Officer",
    "Production Officer",
    "Food Safety Officer",
    "Environmental Health Officer",
    "Food Industry Consultant",
    "Agriculture Officer",
    "Food Safety Trainer",
    "Microbiologist",
    "Applied Chemist",
    "Halal Certification Officer",
    "Supply Chain Management",
    "Marketing",
    "Other",
  ];

  async function handleSubmit() {

    // Required fields
    if (!title.trim()) {
      alert("Please enter a requirement title.");
      return;
    }

    if (!category) {
      alert("Please select a service category.");
      return;
    }

    if (category === "Other" && !otherCategory.trim()) {
      alert("Please specify the category.");
      return;
    }

    if (!description.trim()) {
      alert("Please enter a description.");
      return;
    }

    if (!deadline) {
      alert("Please select a deadline.");
      return;
    }

    if (budget && Number(budget) <= 0) {
      alert("Budget must be greater than 0.");
      return;
    }

    try {
      const user = JSON.parse(localStorage.getItem("user") || "{}");

      if (!user.id) {
        alert("Please login first.");
        return;
      }

      if (!user.fboId) {
        alert("Your FBO profile is incomplete.");
        return;
      }

      const response = await fetch("/api/requirements", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          title,
          category:
            category === "Other"
              ? otherCategory
              : category,
          description,
          budget: budget ? Number(budget) : null,
          deadline,
          fboId: user.fboId,
        }),
      });

      const data = await response.json();

      if (response.ok) {
        alert(data.message);

        setTitle("");
        setCategory("");
        setOtherCategory("");
        setDescription("");
        setBudget("");
        setDeadline("");

        router.push("/fbo/dashboard");
      } else {
        alert(data.message);
      }
    } catch (error) {
      console.error(error);
      alert("Something went wrong.");
    }
  }

  return (
    <>
      <Navbar />

      <main className="min-h-screen bg-slate-100 py-10">
        <div className="mx-auto max-w-5xl rounded-3xl bg-white p-10 shadow-lg">

          <h1 className="text-4xl font-bold">
            Post New Requirement
          </h1>

          <p className="mt-2 mb-8 text-gray-500">
            Tell experts exactly what assistance you need.
          </p>

          <div className="space-y-6">

            <div>
              <label className="mb-2 block font-semibold">
                Requirement Title
              </label>

              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Example: Need HACCP Consultant for Restaurant"
                className="w-full rounded-lg border p-3"
              />
            </div>

            <div>
              <label className="mb-2 block font-semibold">
                Service Category
              </label>

              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full rounded-lg border p-3"
              >
                <option value="">Select Category</option>

                {categories.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </div>

            {category === "Other" && (
              <input
                type="text"
                value={otherCategory}
                onChange={(e) => setOtherCategory(e.target.value)}
                placeholder="Enter category"
                className="w-full rounded-lg border p-3"
              />
            )}

            <div>
              <label className="mb-2 block font-semibold">
                Describe Your Requirement
              </label>

              <textarea
                rows={6}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Explain your requirement in detail..."
                className="w-full rounded-lg border p-3"
              />
            </div>

            <div className="grid gap-6 md:grid-cols-2">

              <div>
                <label className="mb-2 block font-semibold">
                  Budget (Optional)
                </label>

                <input
                  type="number"
                  value={budget}
                  onChange={(e) => setBudget(e.target.value)}
                  placeholder="5000"
                  className="w-full rounded-lg border p-3"
                />
              </div>

              <div>
                <label className="mb-2 block font-semibold">
                  Deadline
                </label>

                <input
                  type="date"
                  value={deadline}
                  onChange={(e) => setDeadline(e.target.value)}
                  className="w-full rounded-lg border p-3"
                />
              </div>

            </div>

            <div className="flex gap-4">

              <Link href="/fbo/dashboard">
                <button className="rounded-lg border px-8 py-3 font-semibold">
                  Cancel
                </button>
              </Link>

              <button
                onClick={handleSubmit}
                className="rounded-lg bg-emerald-600 px-8 py-3 font-semibold text-white hover:bg-emerald-700"
              >
                Publish Requirement
              </button>

            </div>

          </div>

        </div>
      </main>
    </>
  );
}