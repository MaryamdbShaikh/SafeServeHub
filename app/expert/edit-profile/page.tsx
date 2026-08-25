"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

export default function EditExpertProfilePage() {
  const router = useRouter();

  const [loading, setLoading] = useState(true);

  const [currentPosition, setCurrentPosition] = useState("");
  const [prc, setPrc] = useState("");
  const [cnic, setCnic] = useState("");
  const [domicile, setDomicile] = useState("");
  const [bio, setBio] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [achievements, setAchievements] = useState("");

  const [education, setEducation] = useState<string[]>([""]);
  const [experience, setExperience] = useState<string[]>([""]);
  const [certifications, setCertifications] = useState<string[]>([""]);
  const [courses, setCourses] = useState<string[]>([""]);
  const [skills, setSkills] = useState<string[]>([""]);

  useEffect(() => {
    async function loadProfile() {
      try {
        const user = JSON.parse(localStorage.getItem("user") || "{}");

        if (!user.id) {
          router.push("/login");
          return;
        }

        const response = await fetch(
          `/api/expert/profile?userId=${user.id}`
        );

        const data = await response.json();

        if (!response.ok) {
          alert(data.message);
          router.push("/expert/dashboard");
          return;
        }

        setCurrentPosition(data.currentPosition || "");
        setPrc(data.prc || "");
        setCnic(data.cnic || "");
        setDomicile(data.domicile || "");
        setBio(data.bio || "");
        setPhoneNumber(data.phoneNumber || "");
        setAchievements(data.achievements || "");

        setEducation(
          data.education
            ? data.education.split(", ")
            : [""]
        );

        setExperience(
          data.experience
            ? data.experience.split(", ")
            : [""]
        );

        setCertifications(
          data.certifications
            ? data.certifications.split(", ")
            : [""]
        );

        setCourses(
          data.courses
            ? data.courses.split(", ")
            : [""]
        );

        setSkills(
          data.skills
            ? data.skills.split(", ")
            : [""]
        );
      } catch (error) {
        console.error(error);
        alert("Failed to load profile.");
      } finally {
        setLoading(false);
      }
    }

    loadProfile();
  }, [router]);

  const addEducation = () =>
    setEducation([...education, ""]);

  const addExperience = () =>
    setExperience([...experience, ""]);

  const addCertification = () =>
    setCertifications([...certifications, ""]);

  const addCourse = () =>
    setCourses([...courses, ""]);

  const addSkill = () =>
    setSkills([...skills, ""]);

  async function handleUpdate() {
    const user = JSON.parse(localStorage.getItem("user") || "{}");

    if (!user.id) {
      alert("Please login first.");
      return;
    }

    if (
      !currentPosition.trim() ||
      !prc.trim() ||
      !cnic.trim() ||
      !domicile.trim() ||
      !bio.trim() ||
      !phoneNumber.trim() ||
      education.filter((e) => e.trim() !== "").length === 0 ||
      certifications.filter((c) => c.trim() !== "").length === 0 ||
      courses.filter((c) => c.trim() !== "").length === 0
    ) {
      alert(
        "Please fill all required fields. Skills, Experience and Achievements are optional."
      );
      return;
    }

    try {
      const response = await fetch("/api/expert/profile", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          userId: user.id,

          currentPosition: currentPosition.trim(),
          prc: prc.trim(),
          cnic: cnic.trim(),
          domicile: domicile.trim(),
          bio: bio.trim(),
          phoneNumber: phoneNumber.trim(),
          achievements: achievements.trim(),

          experience: experience
            .filter((item) => item.trim() !== "")
            .join(", "),

          education: education
            .filter((item) => item.trim() !== "")
            .join(", "),

          certifications: certifications
            .filter((item) => item.trim() !== "")
            .join(", "),

          skills: skills
            .filter((item) => item.trim() !== "")
            .join(", "),

          courses: courses
            .filter((item) => item.trim() !== "")
            .join(", "),
        }),
      });

      const data = await response.json();

      if (response.ok) {
        alert(data.message);
        router.push("/expert/dashboard");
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
        Loading Profile...
      </div>
    );
  }

  return (   
     <main className="min-h-screen bg-slate-100 py-12">
      <div className="mx-auto max-w-5xl rounded-2xl bg-white p-10 shadow-xl">

        <h1 className="mb-2 text-4xl font-bold">
          Edit Expert Profile
        </h1>

        <p className="mb-10 text-gray-500">
          Update your professional information.
        </p>

        <div className="space-y-6">

          <input
            type="text"
            value={currentPosition}
            onChange={(e) => setCurrentPosition(e.target.value)}
            placeholder="Current Working Position"
            className="w-full rounded-lg border p-3"
          />

          <input
            type="text"
            value={prc}
            onChange={(e) => setPrc(e.target.value)}
            placeholder="PRC Number"
            className="w-full rounded-lg border p-3"
          />

          <input
            type="text"
            value={cnic}
            onChange={(e) => setCnic(e.target.value)}
            placeholder="CNIC Number"
            className="w-full rounded-lg border p-3"
          />

          <input
            type="text"
            value={domicile}
            onChange={(e) => setDomicile(e.target.value)}
            placeholder="Domicile"
            className="w-full rounded-lg border p-3"
          />

          <textarea
            rows={4}
            value={bio}
            onChange={(e) => setBio(e.target.value)}
            placeholder="Write a short bio..."
            className="w-full rounded-lg border p-3"
          />

          <input
            type="tel"
            value={phoneNumber}
            onChange={(e) => setPhoneNumber(e.target.value)}
            placeholder="Phone Number"
            className="w-full rounded-lg border p-3"
          />

          <textarea
            rows={3}
            value={achievements}
            onChange={(e) => setAchievements(e.target.value)}
            placeholder="Featured Achievements"
            className="w-full rounded-lg border p-3"
          />

          {/* EXPERIENCE */}

          <div>

            <h2 className="mb-3 text-xl font-bold">
              Experience
            </h2>

            {experience.map((item, index) => (

              <input
                key={index}
                type="text"
                value={item}
                onChange={(e) => {
                  const updated = [...experience];
                  updated[index] = e.target.value;
                  setExperience(updated);
                }}
                placeholder="QA Officer - ABC Foods (2022 - Present)"
                className="mb-3 w-full rounded-lg border p-3"
              />

            ))}

            <button
              type="button"
              onClick={addExperience}
              className="rounded-lg bg-emerald-600 px-4 py-2 text-white hover:bg-emerald-700"
            >
              + Add Experience
            </button>

          </div>

          {/* EDUCATION */}

          <div>

            <h2 className="mb-3 text-xl font-bold">
              Education
            </h2>

            {education.map((item, index) => (

              <input
                key={index}
                type="text"
                value={item}
                onChange={(e) => {
                  const updated = [...education];
                  updated[index] = e.target.value;
                  setEducation(updated);
                }}
                placeholder="University of Karachi - BS Food Science"
                className="mb-3 w-full rounded-lg border p-3"
              />

            ))}

            <button
              type="button"
              onClick={addEducation}
              className="rounded-lg bg-blue-600 px-4 py-2 text-white hover:bg-blue-700"
            >
              + Add Education
            </button>

          </div>

          {/* CERTIFICATIONS */}

          <div>

            <h2 className="mb-3 text-xl font-bold">
              Licenses & Certifications
            </h2>

            {certifications.map((item, index) => (

              <input
                key={index}
                type="text"
                value={item}
                onChange={(e) => {
                  const updated = [...certifications];
                  updated[index] = e.target.value;
                  setCertifications(updated);
                }}
                placeholder="ISO 22000 Lead Auditor"
                className="mb-3 w-full rounded-lg border p-3"
              />

            ))}

            <button
              type="button"
              onClick={addCertification}
              className="rounded-lg bg-purple-600 px-4 py-2 text-white hover:bg-purple-700"
            >
              + Add Certification
            </button>

          </div>
                    {/* COURSES */}

          <div>

            <h2 className="mb-3 text-xl font-bold">
              Courses
            </h2>

            {courses.map((item, index) => (

              <input
                key={index}
                type="text"
                value={item}
                onChange={(e) => {
                  const updated = [...courses];
                  updated[index] = e.target.value;
                  setCourses(updated);
                }}
                placeholder="Advanced HACCP Training"
                className="mb-3 w-full rounded-lg border p-3"
              />

            ))}

            <button
              type="button"
              onClick={addCourse}
              className="rounded-lg bg-orange-600 px-4 py-2 text-white hover:bg-orange-700"
            >
              + Add Course
            </button>

          </div>

          {/* SKILLS */}

          <div>

            <h2 className="mb-3 text-xl font-bold">
              Skills
            </h2>

            {skills.map((item, index) => (

              <input
                key={index}
                type="text"
                value={item}
                onChange={(e) => {
                  const updated = [...skills];
                  updated[index] = e.target.value;
                  setSkills(updated);
                }}
                placeholder="HACCP"
                className="mb-3 w-full rounded-lg border p-3"
              />

            ))}

            <button
              type="button"
              onClick={addSkill}
              className="rounded-lg bg-pink-600 px-4 py-2 text-white hover:bg-pink-700"
            >
              + Add Skill
            </button>

          </div>

          <button
            type="button"
            onClick={handleUpdate}
            className="mt-8 w-full rounded-lg bg-emerald-600 py-4 text-lg font-semibold text-white hover:bg-emerald-700"
          >
            Update Profile
          </button>

        </div>

      </div>

    </main>
  );
}