import { z } from "zod";

/* =========================
   COMMON VALIDATIONS
========================= */

export const nameSchema = z
  .string()
  .trim()
  .min(2, "Name must contain at least 2 characters.")
  .max(100, "Name is too long.")
  .regex(
    /^[A-Za-z][A-Za-z\s.'-]*$/,
    "Name must start with a letter and contain only letters, spaces, apostrophes, dots, or hyphens."
  );

export const emailSchema = z
  .string()
  .trim()
  .email("Please enter a valid email address.");

export const phoneSchema = z
  .string()
  .trim()
  .regex(
    /^(03\d{9}|\+923\d{9})$/,
    "Enter a valid Pakistani phone number, e.g. 03001234567 or +923001234567."
  );

export const cnicSchema = z
  .string()
  .trim()
  .regex(
    /^\d{5}-\d{7}-\d$/,
    "CNIC must be in the format 42101-1234567-1."
  );

export const passwordSchema = z
  .string()
  .min(8, "Password must contain at least 8 characters.")
  .max(100, "Password is too long.")
  .regex(/[A-Z]/, "Password must contain at least one uppercase letter.")
  .regex(/[a-z]/, "Password must contain at least one lowercase letter.")
  .regex(/\d/, "Password must contain at least one number.");

/* =========================
   REGISTRATION
========================= */

export const registerSchema = z
  .object({
    fullName: nameSchema,

    email: emailSchema,

    password: passwordSchema,

    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match.",
    path: ["confirmPassword"],
  });

/* =========================
   FBO PROFILE
========================= */

export const fboProfileSchema = z.object({
  businessName: z
    .string()
    .trim()
    .min(2, "Business name must contain at least 2 characters.")
    .max(150, "Business name is too long."),

  businessType: z
    .string()
    .trim()
    .min(1, "Please select a business type."),

  city: z
    .string()
    .trim()
    .min(2, "City is required.")
    .max(100, "City name is too long.")
    .regex(
      /^[A-Za-z\s.'-]+$/,
      "City must contain only letters."
    ),

  address: z
    .string()
    .trim()
    .min(5, "Please enter a complete address.")
    .max(300, "Address is too long."),

  phoneNumber: phoneSchema,
});

/* =========================
   EXPERT PROFILE
========================= */

export const expertProfileSchema = z.object({
  currentPosition: z
    .string()
    .trim()
    .min(2, "Current position is required.")
    .max(150, "Current position is too long."),

  prc: z
    .string()
    .trim()
    .min(1, "PRC number is required.")
    .max(100, "PRC number is too long."),

  cnic: cnicSchema,

  domicile: z
    .string()
    .trim()
    .min(2, "Domicile is required.")
    .max(100, "Domicile is too long."),

  bio: z
    .string()
    .trim()
    .min(20, "Bio must contain at least 20 characters.")
    .max(1000, "Bio cannot exceed 1000 characters."),

  phoneNumber: phoneSchema,

  achievements: z
    .string()
    .trim()
    .min(2, "Please enter your achievements.")
    .max(1000, "Achievements are too long."),

  experience: z
    .string()
    .trim()
    .min(2, "Experience is required.")
    .max(1000, "Experience is too long."),

  education: z
    .string()
    .trim()
    .min(2, "Education is required.")
    .max(500, "Education information is too long."),

  certifications: z
    .string()
    .trim()
    .min(2, "Certification information is required.")
    .max(1000, "Certification information is too long."),

  skills: z
    .string()
    .trim()
    .min(2, "Please enter your skills.")
    .max(1000, "Skills information is too long."),

  courses: z
    .string()
    .trim()
    .min(2, "Please enter your courses.")
    .max(1000, "Courses information is too long."),
});

/* =========================
   REQUIREMENT / POST
========================= */

export const requirementSchema = z.object({
  title: z
    .string()
    .trim()
    .min(5, "Title must contain at least 5 characters.")
    .max(150, "Title is too long."),

  category: z
    .string()
    .trim()
    .min(1, "Please select a category."),

  description: z
    .string()
    .trim()
    .min(20, "Description must contain at least 20 characters.")
    .max(2000, "Description cannot exceed 2000 characters."),

  budget: z
    .number()
    .positive("Budget must be greater than 0.")
    .optional(),

  deadline: z
    .date()
    .refine(
      (date) => date.getTime() > Date.now(),
      "Deadline must be a future date."
    )
    .optional(),
});