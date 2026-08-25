import Navbar from "@/components/layout/Navbar";
import { prisma } from "@/lib/prisma";
import { notFound } from "next/navigation";

export default async function ExpertProfile({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  const expertId = Number(id);

  if (!expertId || Number.isNaN(expertId)) {
    notFound();
  }

  const expert = await prisma.expert.findUnique({
    where: {
      id: expertId,
    },
    include: {
      user: true,
    },
  });

  if (!expert) {
    notFound();
  }

  return (
    <>
      <Navbar />

      <main className="min-h-screen bg-slate-100 py-10">
        <div className="mx-auto max-w-5xl rounded-3xl bg-white p-10 shadow-lg">

          {/* Header */}
          <div className="flex items-center gap-6">

            {/* Avatar */}
            <div className="flex h-28 w-28 items-center justify-center rounded-full bg-emerald-100 text-5xl font-bold text-emerald-700">
              {expert.user.fullName.charAt(0).toUpperCase()}
            </div>

            <div>
              <h1 className="text-4xl font-bold">
                {expert.user.fullName}
              </h1>

              <p className="mt-2 text-lg text-gray-600">
                {expert.currentPosition}
              </p>

              <p className="mt-1 text-sm text-emerald-600">
                Expert ID: {expert.id}
              </p>
            </div>

          </div>

          <hr className="my-8" />

          {/* Bio */}
          <section className="space-y-8">

            <div>
              <h2 className="text-2xl font-bold">
                Bio
              </h2>

              <p className="mt-2 text-gray-600">
                {expert.bio || "No bio provided."}
              </p>
            </div>

            {/* Current Position */}
            <div>
              <h2 className="text-2xl font-bold">
                Current Position
              </h2>

              <p className="mt-2 text-gray-600">
                {expert.currentPosition || "Not provided."}
              </p>
            </div>

            {/* Experience */}
            <div>
              <h2 className="text-2xl font-bold">
                Experience
              </h2>

              <p className="mt-2 whitespace-pre-line text-gray-600">
                {expert.experience || "No experience information provided."}
              </p>
            </div>

            {/* Education */}
            <div>
              <h2 className="text-2xl font-bold">
                Education
              </h2>

              <p className="mt-2 whitespace-pre-line text-gray-600">
                {expert.education || "No education information provided."}
              </p>
            </div>

            {/* Certifications */}
            <div>
              <h2 className="text-2xl font-bold">
                Certifications
              </h2>

              <p className="mt-2 whitespace-pre-line text-gray-600">
                {expert.certifications || "No certifications provided."}
              </p>
            </div>

            {/* Achievements */}
            <div>
              <h2 className="text-2xl font-bold">
                Achievements
              </h2>

              <p className="mt-2 whitespace-pre-line text-gray-600">
                {expert.achievements || "No achievements provided."}
              </p>
            </div>

            {/* Skills */}
            <div>
              <h2 className="text-2xl font-bold">
                Skills
              </h2>

              {expert.skills ? (
                <div className="mt-3 flex flex-wrap gap-3">
                  {expert.skills
                    .split(",")
                    .map((skill, index) => (
                      <span
                        key={index}
                        className="rounded-full bg-emerald-100 px-4 py-2 text-emerald-700"
                      >
                        {skill.trim()}
                      </span>
                    ))}
                </div>
              ) : (
                <p className="mt-2 text-gray-600">
                  No skills provided.
                </p>
              )}
            </div>

            {/* Courses */}
            <div>
              <h2 className="text-2xl font-bold">
                Courses
              </h2>

              <p className="mt-2 whitespace-pre-line text-gray-600">
                {expert.courses || "No courses provided."}
              </p>
            </div>

            {/* Contact Information */}
            <div>
              <h2 className="text-2xl font-bold">
                Contact Information
              </h2>

              <div className="mt-3 space-y-2 text-gray-600">
                <p>
                  <strong>Email:</strong>{" "}
                  {expert.user.email}
                </p>

                <p>
                  <strong>Phone:</strong>{" "}
                  {expert.phoneNumber || "Not provided."}
                </p>
              </div>
            </div>

          </section>

        </div>
      </main>
    </>
  );
}