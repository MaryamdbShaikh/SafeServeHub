"use client";

import Navbar from "@/components/layout/Navbar";
import { useRouter, useParams } from "next/navigation";
import { useEffect, useState } from "react";

export default function EditRequirementPage() {
  const router = useRouter();
  const params = useParams();

  const [loading, setLoading] = useState(true);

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

  useEffect(() => {
    async function loadRequirement() {
      try {
        const response = await fetch(`/api/requirements/${params.id}`);
        const data = await response.json();

        setTitle(data.title);
        setCategory(data.category);
        setDescription(data.description);
        setBudget(data.budget ? data.budget.toString() : "");

        if (data.deadline) {
          setDeadline(data.deadline.split("T")[0]);
        }

        setLoading(false);
      } catch (error) {
        console.error(error);
      }
    }

    loadRequirement();
  }, [params.id]);

  async function handleUpdate() {
    if (!title.trim()) {
      alert("Please enter a title.");
      return;
    }

    if (!category) {
      alert("Please select a category.");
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
      const response = await fetch(`/api/requirements/${params.id}`, {
        method: "PUT",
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
          budget,
          deadline,
        }),
      });

      const data = await response.json();

      if (response.ok) {
        alert(data.message);
        router.push("/fbo/dashboard");
      } else {
        alert(data.message);
      }
    } catch (error) {
      console.error(error);
      alert("Something went wrong.");
    }
  }

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center text-2xl">
        Loading...
      </div>
    );
  }

  return (
    <>
      <Navbar />

      <main className="min-h-screen bg-slate-100 py-10">
        <div className="mx-auto max-w-5xl rounded-3xl bg-white p-10 shadow-lg">

          <h1 className="text-4xl font-bold">
            Edit Requirement
          </h1>

          <p className="mb-8 mt-2 text-gray-500">
            Update your requirement details.
          </p>

          <div className="space-y-6">

            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full rounded-lg border p-3"
              placeholder="Requirement Title"
            />

            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full rounded-lg border p-3"
            >
              <option value="">Select Category</option>

              {categories.map((item) => (
                <option key={item}>
                  {item}
                </option>
              ))}
            </select>

            {category === "Other" && (
              <input
                value={otherCategory}
                onChange={(e) =>
                  setOtherCategory(e.target.value)
                }
                className="w-full rounded-lg border p-3"
                placeholder="Enter category"
              />
            )}

            <textarea
              rows={6}
              value={description}
              onChange={(e) =>
                setDescription(e.target.value)
              }
              className="w-full rounded-lg border p-3"
            />

            <div className="grid gap-6 md:grid-cols-2">

              <input
                type="number"
                value={budget}
                onChange={(e) =>
                  setBudget(e.target.value)
                }
                className="rounded-lg border p-3"
                placeholder="Budget"
              />

              <input
                type="date"
                value={deadline}
                onChange={(e) =>
                  setDeadline(e.target.value)
                }
                className="rounded-lg border p-3"
              />

            </div>

            <button
              onClick={handleUpdate}
              className="rounded-lg bg-emerald-600 px-8 py-3 font-semibold text-white hover:bg-emerald-700"
            >
              Update Requirement
            </button>

          </div>

        </div>
      </main>
    </>
  );
}