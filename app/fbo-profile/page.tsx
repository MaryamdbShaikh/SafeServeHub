"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { z } from "zod";

const fboSchema = z.object({
  businessName: z
    .string()
    .trim()
    .min(2, "Business name is required.")
    .regex(
      /^[A-Za-z][A-Za-z0-9\s&.'-]*$/,
      "Business name must start with a letter."
    ),

  businessType: z
    .string()
    .trim()
    .min(1, "Please select a business type."),

  otherBusinessType: z.string().trim(),

  cnic: z
    .string()
    .trim()
    .regex(
      /^\d{5}-\d{7}-\d$/,
      "CNIC must be in format 42101-1234567-1."
    ),

  city: z
    .string()
    .trim()
    .min(1, "Please select a city."),

  address: z
    .string()
    .trim()
    .min(5, "Please enter a valid business address."),

  phoneNumber: z
    .string()
    .trim()
    .regex(
      /^(03\d{9}|\+923\d{9})$/,
      "Enter a valid Pakistani phone number, e.g. 03001234567 or +923001234567."
    ),
});

export default function FBOProfilePage() {
  const router = useRouter();

  const [businessName, setBusinessName] = useState("");
  const [businessType, setBusinessType] = useState("");
  const [otherBusinessType, setOtherBusinessType] = useState("");
  const [cnic, setCnic] = useState("");
  const [city, setCity] = useState("");
  const [address, setAddress] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");

  const [errors, setErrors] = useState<Record<string, string>>({});

  // ==============================
  // BUSINESS TYPES
  // ==============================

  const businessTypes = [
    "Hotel",
    "Restaurant",
    "Catering Service",
    "Large Food Manufacturing Industry",
    "Small Food Manufacturing Industry",
    "Consumer Packaged Goods",
    "Tea Shop / Café",
    "Food Stall",
    "Canteen",
    "Dairy",
    "Other",
  ];

  // ==============================
  // PAKISTAN CITIES
  // ==============================

  const cities = [
    "Karachi",
    "Lahore",
    "Islamabad",
    "Rawalpindi",
    "Faisalabad",
    "Multan",
    "Peshawar",
    "Quetta",
    "Hyderabad",
    "Sukkur",
    "Larkana",
    "Nawabshah",
    "Mirpur Khas",
    "Thatta",
    "Badin",
    "Jacobabad",
    "Dadu",
    "Khairpur",
    "Ghotki",
    "Mithi",
    "Muzaffarabad",
    "Mirpur",
    "Rawalakot",
    "Gilgit",
    "Skardu",
    "Chitral",
    "Abbottabad",
    "Mardan",
    "Swat",
    "Kohat",
    "Bannu",
    "Dera Ismail Khan",
    "Mingora",
    "Nowshera",
    "Sialkot",
    "Gujranwala",
    "Sargodha",
    "Bahawalpur",
    "Sahiwal",
    "Gujrat",
    "Jhelum",
    "Sheikhupura",
    "Kasur",
    "Okara",
    "Rahim Yar Khan",
    "Dera Ghazi Khan",
    "Jhang",
    "Mianwali",
    "Attock",
    "Chakwal",
    "Muridke",
    "Wah Cantt",
    "Taxila",
    "Hafizabad",
    "Khanewal",
    "Layyah",
    "Vehari",
    "Toba Tek Singh",
    "Bhalwal",
    "Pakpattan",
    "Bhakkar",
    "Chiniot",
    "Kot Addu",
  ];

  // ==============================
  // FIELD VALIDATION
  // ==============================

  function validateField(field: string, value: string) {
    setErrors((prev) => {
      const updated = { ...prev };

      if (field === "businessName") {
        if (!value.trim()) {
          updated.businessName = "Business name is required.";
        } else if (
          !/^[A-Za-z][A-Za-z0-9\s&.'-]*$/.test(value.trim())
        ) {
          updated.businessName =
            "Business name must start with a letter.";
        } else {
          delete updated.businessName;
        }
      }

      if (field === "cnic") {
        if (!/^\d{5}-\d{7}-\d$/.test(value.trim())) {
          updated.cnic =
            "CNIC must be in format 42101-1234567-1.";
        } else {
          delete updated.cnic;
        }
      }

      if (field === "city") {
        if (!value.trim()) {
          updated.city = "Please select a city.";
        } else {
          delete updated.city;
        }
      }

      if (field === "phoneNumber") {
        if (
          !/^(03\d{9}|\+923\d{9})$/.test(value.trim())
        ) {
          updated.phoneNumber =
            "Use 03001234567 or +923001234567.";
        } else {
          delete updated.phoneNumber;
        }
      }

      if (field === "address") {
        if (!value.trim()) {
          updated.address = "Address is required.";
        } else if (value.trim().length < 5) {
          updated.address =
            "Please enter a valid address.";
        } else {
          delete updated.address;
        }
      }

      return updated;
    });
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

    const result = fboSchema.safeParse({
      businessName,
      businessType,
      otherBusinessType,
      cnic,
      city,
      address,
      phoneNumber,
    });

    if (!result.success) {
      const fieldErrors: Record<string, string> = {};

      result.error.issues.forEach((issue) => {
        const field = issue.path[0];

        if (typeof field === "string") {
          fieldErrors[field] = issue.message;
        }
      });

      if (
        businessType === "Other" &&
        !otherBusinessType.trim()
      ) {
        fieldErrors.otherBusinessType =
          "Please specify your business type.";
      }

      setErrors(fieldErrors);

      return;
    }

    if (
      businessType === "Other" &&
      !otherBusinessType.trim()
    ) {
      setErrors({
        otherBusinessType:
          "Please specify your business type.",
      });

      return;
    }

    try {
      const response = await fetch("/api/fbo", {
        method: "POST",

        headers: {
          "Content-Type": "application/json",
        },

        body: JSON.stringify({
          businessName: businessName.trim(),

          businessType:
            businessType === "Other"
              ? otherBusinessType.trim()
              : businessType,

          cnic: cnic.trim(),

          city: city.trim(),

          address: address.trim(),

          phoneNumber: phoneNumber.trim(),

          userId: user.id,
        }),
      });

      const data = await response.json();

      if (response.ok) {
        alert(data.message);

        const updatedUser = {
          ...user,
          fboId: data.fbo.id,
        };

        localStorage.setItem(
          "user",
          JSON.stringify(updatedUser)
        );

        router.push("/fbo/dashboard");
      } else {
        alert(data.message);
      }
    } catch (error) {
      console.error("FBO PROFILE ERROR:", error);

      alert("Something went wrong.");
    }
  }

  return (
    <main className="min-h-screen bg-slate-100 py-12">

      <div className="mx-auto max-w-3xl rounded-2xl bg-white p-10 shadow-xl">

        <h1 className="mb-2 text-4xl font-bold">
          Complete Your Business Profile
        </h1>

        <p className="mb-10 text-gray-500">
          Tell us about your food business.
        </p>

        <div className="space-y-6">

          {/* ==============================
              BUSINESS NAME
          ============================== */}

          <div>

            <label className="mb-2 block font-semibold">
              Business Name
            </label>

            <input
              type="text"
              value={businessName}
              onChange={(e) => {
                setBusinessName(e.target.value);

                validateField(
                  "businessName",
                  e.target.value
                );
              }}
              placeholder="ABC Restaurant"
              className={`w-full rounded-lg border p-3 outline-none ${
                errors.businessName
                  ? "border-red-500"
                  : "border-gray-300"
              }`}
            />

            {errors.businessName && (
              <p className="mt-1 text-sm text-red-600">
                {errors.businessName}
              </p>
            )}

          </div>


          {/* ==============================
              BUSINESS TYPE
          ============================== */}

          <div>

            <label className="mb-2 block font-semibold">
              Business Type
            </label>

            <select
              value={businessType}
              onChange={(e) => {
                setBusinessType(e.target.value);

                setErrors((prev) => ({
                  ...prev,
                  businessType: "",
                  otherBusinessType: "",
                }));
              }}
              className={`w-full rounded-lg border p-3 outline-none ${
                errors.businessType
                  ? "border-red-500"
                  : "border-gray-300"
              }`}
            >

              <option value="">
                Select Business Type
              </option>

              {businessTypes.map((type) => (
                <option key={type} value={type}>
                  {type}
                </option>
              ))}

            </select>

            {errors.businessType && (
              <p className="mt-1 text-sm text-red-600">
                {errors.businessType}
              </p>
            )}

          </div>


          {/* ==============================
              OTHER BUSINESS TYPE
          ============================== */}

          {businessType === "Other" && (
            <div>

              <label className="mb-2 block font-semibold">
                Specify Business Type
              </label>

              <input
                type="text"
                value={otherBusinessType}
                onChange={(e) => {
                  setOtherBusinessType(e.target.value);

                  setErrors((prev) => ({
                    ...prev,
                    otherBusinessType: "",
                  }));
                }}
                placeholder="Enter your business type"
                className={`w-full rounded-lg border p-3 outline-none ${
                  errors.otherBusinessType
                    ? "border-red-500"
                    : "border-gray-300"
                }`}
              />

              {errors.otherBusinessType && (
                <p className="mt-1 text-sm text-red-600">
                  {errors.otherBusinessType}
                </p>
              )}

            </div>
          )}


          {/* ==============================
              CNIC
          ============================== */}

          <div>

            <label className="mb-2 block font-semibold">
              CNIC Number
            </label>

            <input
              type="text"
              value={cnic}
              onChange={(e) => {
                setCnic(e.target.value);

                validateField(
                  "cnic",
                  e.target.value
                );
              }}
              placeholder="42101-1234567-1"
              maxLength={15}
              className={`w-full rounded-lg border p-3 outline-none ${
                errors.cnic
                  ? "border-red-500"
                  : "border-gray-300"
              }`}
            />

            {errors.cnic && (
              <p className="mt-1 text-sm text-red-600">
                {errors.cnic}
              </p>
            )}

            <p className="mt-1 text-sm text-gray-500">
              Format: 42101-1234567-1
            </p>

          </div>


          {/* ==============================
              CITY
          ============================== */}

          <div>

            <label className="mb-2 block font-semibold">
              City
            </label>

            <select
              value={city}
              onChange={(e) => {
                setCity(e.target.value);

                validateField(
                  "city",
                  e.target.value
                );
              }}
              className={`w-full rounded-lg border p-3 outline-none ${
                errors.city
                  ? "border-red-500"
                  : "border-gray-300"
              }`}
            >

              <option value="">
                Select City
              </option>

              {cities.map((cityName) => (
                <option
                  key={cityName}
                  value={cityName}
                >
                  {cityName}
                </option>
              ))}

            </select>

            {errors.city && (
              <p className="mt-1 text-sm text-red-600">
                {errors.city}
              </p>
            )}

          </div>


          {/* ==============================
              ADDRESS
          ============================== */}

          <div>

            <label className="mb-2 block font-semibold">
              Business Address
            </label>

            <textarea
              rows={3}
              value={address}
              onChange={(e) => {
                setAddress(e.target.value);

                validateField(
                  "address",
                  e.target.value
                );
              }}
              placeholder="Enter your business address"
              className={`w-full rounded-lg border p-3 outline-none ${
                errors.address
                  ? "border-red-500"
                  : "border-gray-300"
              }`}
            />

            {errors.address && (
              <p className="mt-1 text-sm text-red-600">
                {errors.address}
              </p>
            )}

          </div>


          {/* ==============================
              PHONE
          ============================== */}

          <div>

            <label className="mb-2 block font-semibold">
              Phone Number
            </label>

            <input
              type="tel"
              value={phoneNumber}
              onChange={(e) => {
                setPhoneNumber(e.target.value);

                validateField(
                  "phoneNumber",
                  e.target.value
                );
              }}
              placeholder="03001234567 or +923001234567"
              maxLength={13}
              className={`w-full rounded-lg border p-3 outline-none ${
                errors.phoneNumber
                  ? "border-red-500"
                  : "border-gray-300"
              }`}
            />

            {errors.phoneNumber && (
              <p className="mt-1 text-sm text-red-600">
                {errors.phoneNumber}
              </p>
            )}

            <p className="mt-1 text-sm text-gray-500">
              Format: 03001234567 or +923001234567
            </p>

          </div>


          {/* ==============================
              CONTINUE
          ============================== */}

          <button
            type="button"
            onClick={handleSubmit}
            className="w-full rounded-lg bg-emerald-600 p-4 text-lg font-semibold text-white transition hover:bg-emerald-700"
          >
            Continue
          </button>

        </div>

      </div>

    </main>
  );
}