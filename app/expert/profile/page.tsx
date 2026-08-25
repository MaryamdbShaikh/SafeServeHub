"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function ExpertProfilePage() {
  const router = useRouter();

  const [currentPosition, setCurrentPosition] = useState("");
  const [prc, setPrc] = useState("");
  const [cnic, setCnic] = useState("");
  const [domicile, setDomicile] = useState("");
  const [bio, setBio] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [achievements, setAchievements] = useState("");

  const [education, setEducation] = useState([""]);
  const [experience, setExperience] = useState([""]);
  const [certifications, setCertifications] = useState([""]);
  const [courses, setCourses] = useState([""]);
  const [skills, setSkills] = useState([""]);

  const [errors, setErrors] = useState<{
    currentPosition?: string;
    prc?: string;
    cnic?: string;
    domicile?: string;
    bio?: string;
    phoneNumber?: string;
  }>({});

  const addEducation = () => {
    setEducation([...education, ""]);
  };

  const addExperience = () => {
    setExperience([...experience, ""]);
  };

  const addCertification = () => {
    setCertifications([...certifications, ""]);
  };

  const addCourse = () => {
    setCourses([...courses, ""]);
  };

  const addSkill = () => {
    setSkills([...skills, ""]);
  };

  // ==============================
  // CNIC FORMAT
  // ==============================

  function formatCnic(value: string) {
    // Only numbers
    const numbers = value.replace(/\D/g, "").slice(0, 13);

    if (numbers.length <= 5) {
      return numbers;
    }

    if (numbers.length <= 12) {
      return `${numbers.slice(0, 5)}-${numbers.slice(5)}`;
    }

    return `${numbers.slice(0, 5)}-${numbers.slice(
      5,
      12
    )}-${numbers.slice(12)}`;
  }

  // ==============================
  // PHONE FORMAT
  // ==============================

  function handlePhoneChange(value: string) {
    // Allow only numbers and +
    let cleaned = value.replace(/[^\d+]/g, "");

    // + can only be at the beginning
    if (cleaned.includes("+")) {
      cleaned =
        "+" +
        cleaned.replace(/\+/g, "");
    }

    // Maximum length
    if (cleaned.startsWith("+92")) {
      cleaned = cleaned.slice(0, 13);
    } else {
      cleaned = cleaned.replace(/\+/g, "").slice(0, 11);
    }

    setPhoneNumber(cleaned);
  }

  // ==============================
  // LIVE VALIDATION
  // ==============================

  function validateField(
    field: string,
    value: string
  ) {
    let message = "";

    if (field === "currentPosition") {
      if (!value.trim()) {
        message = "Current Working Position is required.";
      } else if (!/^[A-Za-z]/.test(value.trim())) {
        message =
          "Current Working Position must start with an alphabet.";
      }
    }

    if (field === "prc") {
      if (!value.trim()) {
        message = "PRC Number is required.";
      }
    }

    if (field === "cnic") {
      if (!value.trim()) {
        message = "CNIC Number is required.";
      } else if (!/^\d{5}-\d{7}-\d{1}$/.test(value)) {
        message =
          "CNIC must be in the format 42101-1234567-1.";
      }
    }

    if (field === "domicile") {
      if (!value.trim()) {
        message = "Domicile is required.";
      } else if (!/^[A-Za-z]/.test(value.trim())) {
        message = "Domicile must start with an alphabet.";
      }
    }

    if (field === "bio") {
      if (!value.trim()) {
        message = "Bio is required.";
      }
    }

    if (field === "phoneNumber") {
      if (!value.trim()) {
        message = "Phone Number is required.";
      } else if (
        !/^(03\d{9}|\+923\d{9})$/.test(value)
      ) {
        message =
          "Use 03001234567 or +923001234567.";
      }
    }

    setErrors((previous) => ({
      ...previous,
      [field]: message,
    }));

    return message;
  }

  // ==============================
  // SUBMIT
  // ==============================

  async function handleSubmit() {
    const user = JSON.parse(
      localStorage.getItem("user") || "{}"
    );

    if (!user.id) {
      alert("Please login first.");
      return;
    }

    // Validate main fields

    const currentPositionError = validateField(
      "currentPosition",
      currentPosition
    );

    const prcError = validateField(
      "prc",
      prc
    );

    const cnicError = validateField(
      "cnic",
      cnic
    );

    const domicileError = validateField(
      "domicile",
      domicile
    );

    const bioError = validateField(
      "bio",
      bio
    );

    const phoneError = validateField(
      "phoneNumber",
      phoneNumber
    );

    if (
      currentPositionError ||
      prcError ||
      cnicError ||
      domicileError ||
      bioError ||
      phoneError
    ) {
      alert("Please fix the errors in the form.");
      return;
    }

    // Education required

    if (
      education.every(
        (item) => item.trim() === ""
      )
    ) {
      alert(
        "Please add at least one Education."
      );
      return;
    }

    // Certification required

    if (
      certifications.every(
        (item) => item.trim() === ""
      )
    ) {
      alert(
        "Please add at least one Certification."
      );
      return;
    }

    // Courses required

    if (
      courses.every(
        (item) => item.trim() === ""
      )
    ) {
      alert(
        "Please add at least one Course."
      );
      return;
    }

    try {
      const response = await fetch(
        "/api/expert/profile",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            userId: user.id,

            currentPosition:
              currentPosition.trim(),

            prc: prc.trim(),

            cnic: cnic.trim(),

            domicile:
              domicile.trim(),

            bio: bio.trim(),

            phoneNumber:
              phoneNumber.trim(),

            achievements:
              achievements.trim(),

            experience: experience
              .filter(
                (item) =>
                  item.trim() !== ""
              )
              .join(", "),

            education: education
              .filter(
                (item) =>
                  item.trim() !== ""
              )
              .join(", "),

            certifications:
              certifications
                .filter(
                  (item) =>
                    item.trim() !== ""
                )
                .join(", "),

            skills: skills
              .filter(
                (item) =>
                  item.trim() !== ""
              )
              .join(", "),

            courses: courses
              .filter(
                (item) =>
                  item.trim() !== ""
              )
              .join(", "),
          }),
        }
      );

      const data = await response.json();

      if (response.ok) {
        alert(data.message);

        localStorage.setItem(
          "user",
          JSON.stringify({
            ...user,
            role: "EXPERT",
            expertId: data.expert.id,
          })
        );

        router.push(
          "/expert/dashboard"
        );
      } else {
        alert(data.message);
      }
    } catch (error) {
      console.error(error);
      alert(
        "Something went wrong."
      );
    }
  }

  return (
    <main className="min-h-screen bg-slate-100 py-12">
      <div className="mx-auto max-w-5xl rounded-2xl bg-white p-10 shadow-xl">

        <h1 className="mb-2 text-4xl font-bold">
          Complete Expert Profile
        </h1>

        <p className="mb-10 text-gray-500">
          Complete your professional profile.
        </p>

        <div className="space-y-6">

          {/* CURRENT POSITION */}

          <div>
            <label className="mb-2 block font-semibold">
              Current Working Position
            </label>

            <input
              type="text"
              value={currentPosition}
              onChange={(e) => {
                setCurrentPosition(
                  e.target.value
                );
                validateField(
                  "currentPosition",
                  e.target.value
                );
              }}
              placeholder="Food Safety Officer"
              className={`w-full rounded-lg border p-3 ${
                errors.currentPosition
                  ? "border-red-500"
                  : "border-gray-300"
              }`}
            />

            {errors.currentPosition && (
              <p className="mt-1 text-sm text-red-600">
                {errors.currentPosition}
              </p>
            )}
          </div>

          {/* PRC */}

          <div>
            <label className="mb-2 block font-semibold">
              PRC Number
            </label>

            <input
              type="text"
              value={prc}
              onChange={(e) => {
                setPrc(e.target.value);
                validateField(
                  "prc",
                  e.target.value
                );
              }}
              placeholder="Enter PRC Number"
              className={`w-full rounded-lg border p-3 ${
                errors.prc
                  ? "border-red-500"
                  : "border-gray-300"
              }`}
            />

            {errors.prc && (
              <p className="mt-1 text-sm text-red-600">
                {errors.prc}
              </p>
            )}
          </div>

          {/* CNIC */}

          <div>
            <label className="mb-2 block font-semibold">
              CNIC Number
            </label>

            <input
              type="text"
              value={cnic}
              onChange={(e) => {
                const formatted =
                  formatCnic(
                    e.target.value
                  );

                setCnic(formatted);

                validateField(
                  "cnic",
                  formatted
                );
              }}
              placeholder="42101-1234567-1"
              maxLength={15}
              className={`w-full rounded-lg border p-3 ${
                errors.cnic
                  ? "border-red-500"
                  : "border-gray-300"
              }`}
            />

            <p className="mt-1 text-xs text-gray-500">
              Format: 5 digits - 7 digits - 1 digit
            </p>

            {errors.cnic && (
              <p className="mt-1 text-sm text-red-600">
                {errors.cnic}
              </p>
            )}
          </div>

          {/* DOMICILE */}

          <div>
            <label className="mb-2 block font-semibold">
              Domicile
            </label>

            <input
              type="text"
              value={domicile}
              onChange={(e) => {
                setDomicile(
                  e.target.value
                );

                validateField(
                  "domicile",
                  e.target.value
                );
              }}
              placeholder="Karachi"
              className={`w-full rounded-lg border p-3 ${
                errors.domicile
                  ? "border-red-500"
                  : "border-gray-300"
              }`}
            />

            {errors.domicile && (
              <p className="mt-1 text-sm text-red-600">
                {errors.domicile}
              </p>
            )}
          </div>

          {/* BIO */}

          <div>
            <label className="mb-2 block font-semibold">
              Bio
            </label>

            <textarea
              rows={4}
              value={bio}
              onChange={(e) => {
                setBio(e.target.value);

                validateField(
                  "bio",
                  e.target.value
                );
              }}
              placeholder="Write a short bio..."
              className={`w-full rounded-lg border p-3 ${
                errors.bio
                  ? "border-red-500"
                  : "border-gray-300"
              }`}
            />

            {errors.bio && (
              <p className="mt-1 text-sm text-red-600">
                {errors.bio}
              </p>
            )}
          </div>

          {/* PHONE */}

          <div>
            <label className="mb-2 block font-semibold">
              Phone Number
            </label>

            <input
              type="tel"
              value={phoneNumber}
              onChange={(e) => {
                handlePhoneChange(
                  e.target.value
                );

                validateField(
                  "phoneNumber",
                  e.target.value
                );
              }}
              placeholder="03001234567"
              className={`w-full rounded-lg border p-3 ${
                errors.phoneNumber
                  ? "border-red-500"
                  : "border-gray-300"
              }`}
            />

            <p className="mt-1 text-xs text-gray-500">
              Use 03001234567 or +923001234567
            </p>

            {errors.phoneNumber && (
              <p className="mt-1 text-sm text-red-600">
                {errors.phoneNumber}
              </p>
            )}
          </div>

          {/* ACHIEVEMENTS */}

          <div>
            <label className="mb-2 block font-semibold">
              Featured Achievements
            </label>

            <textarea
              rows={3}
              value={achievements}
              onChange={(e) =>
                setAchievements(
                  e.target.value
                )
              }
              placeholder="Featured Achievements"
              className="w-full rounded-lg border p-3"
            />
          </div>

          {/* EXPERIENCE */}

          <div>
            <h2 className="mb-3 text-xl font-bold">
              Experience
            </h2>

            {experience.map(
              (item, index) => (
                <input
                  key={index}
                  type="text"
                  value={item}
                  onChange={(e) => {
                    const updated = [
                      ...experience,
                    ];

                    updated[index] =
                      e.target.value;

                    setExperience(
                      updated
                    );
                  }}
                  placeholder="QA Officer - ABC Foods (2022 - Present)"
                  className="mb-3 w-full rounded-lg border p-3"
                />
              )
            )}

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

            {education.map(
              (item, index) => (
                <input
                  key={index}
                  type="text"
                  value={item}
                  onChange={(e) => {
                    const updated = [
                      ...education,
                    ];

                    updated[index] =
                      e.target.value;

                    setEducation(
                      updated
                    );
                  }}
                  placeholder="University of Karachi - BS Food Science"
                  className="mb-3 w-full rounded-lg border p-3"
                />
              )
            )}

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

            {certifications.map(
              (item, index) => (
                <input
                  key={index}
                  type="text"
                  value={item}
                  onChange={(e) => {
                    const updated = [
                      ...certifications,
                    ];

                    updated[index] =
                      e.target.value;

                    setCertifications(
                      updated
                    );
                  }}
                  placeholder="ISO 22000 Lead Auditor"
                  className="mb-3 w-full rounded-lg border p-3"
                />
              )
            )}

            <button
              type="button"
              onClick={
                addCertification
              }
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

            {courses.map(
              (item, index) => (
                <input
                  key={index}
                  type="text"
                  value={item}
                  onChange={(e) => {
                    const updated = [
                      ...courses,
                    ];

                    updated[index] =
                      e.target.value;

                    setCourses(
                      updated
                    );
                  }}
                  placeholder="Advanced HACCP Training"
                  className="mb-3 w-full rounded-lg border p-3"
                />
              )
            )}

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

            {skills.map(
              (item, index) => (
                <input
                  key={index}
                  type="text"
                  value={item}
                  onChange={(e) => {
                    const updated = [
                      ...skills,
                    ];

                    updated[index] =
                      e.target.value;

                    setSkills(
                      updated
                    );
                  }}
                  placeholder="HACCP"
                  className="mb-3 w-full rounded-lg border p-3"
                />
              )
            )}

            <button
              type="button"
              onClick={addSkill}
              className="rounded-lg bg-pink-600 px-4 py-2 text-white hover:bg-pink-700"
            >
              + Add Skill
            </button>
          </div>

          {/* SUBMIT */}

          <button
            type="button"
            onClick={handleSubmit}
            className="mt-8 w-full rounded-lg bg-slate-900 py-4 text-lg font-semibold text-white hover:bg-slate-800"
          >
            Save Profile
          </button>

        </div>
      </div>
    </main>
  );
}