import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";

// ==============================
// VALIDATION HELPERS
// ==============================

function isValidPhone(phone: string) {
  return /^(03\d{9}|\+923\d{9})$/.test(phone);
}

function isValidCnic(cnic: string) {
  return /^\d{5}-\d{7}-\d{1}$/.test(cnic);
}

function startsWithAlphabet(value: string) {
  return /^[A-Za-z]/.test(value.trim());
}

// ==============================
// GET EXPERT PROFILE
// ==============================

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);

    const userId = searchParams.get("userId");

    if (!userId || isNaN(Number(userId))) {
      return NextResponse.json(
        {
          message: "Valid User ID is required.",
        },
        {
          status: 400,
        }
      );
    }

    const expert = await prisma.expert.findUnique({
      where: {
        userId: Number(userId),
      },
    });

    if (!expert) {
      return NextResponse.json(
        {
          message: "Expert profile not found.",
        },
        {
          status: 404,
        }
      );
    }

    return NextResponse.json(expert);
  } catch (error) {
    console.error("GET EXPERT PROFILE ERROR:", error);

    return NextResponse.json(
      {
        message: "Something went wrong.",
      },
      {
        status: 500,
      }
    );
  }
}

// ==============================
// CREATE EXPERT PROFILE
// ==============================

export async function POST(req: Request) {
  try {
    const body = await req.json();

    const {
      userId,
      currentPosition,
      prc,
      cnic,
      domicile,
      bio,
      phoneNumber,
      achievements,
      experience,
      education,
      certifications,
      skills,
      courses,

      // CNIC document keys
      cnicFrontKey,
      cnicBackKey,

      // Kept for compatibility in case frontend
      // is still sending these names.
      cnicFrontUrl,
      cnicBackUrl,
    } = body;

    // ==============================
    // USER ID
    // ==============================

    if (!userId || isNaN(Number(userId))) {
      return NextResponse.json(
        {
          message: "Valid User ID is required.",
        },
        {
          status: 400,
        }
      );
    }

    const numericUserId = Number(userId);

    // ==============================
    // CHECK USER
    // ==============================

    const user = await prisma.user.findUnique({
      where: {
        id: numericUserId,
      },
    });

    if (!user) {
      return NextResponse.json(
        {
          message: "User not found.",
        },
        {
          status: 404,
        }
      );
    }

    // ==============================
    // REQUIRED FIELDS
    // ==============================

    if (!currentPosition?.trim()) {
      return NextResponse.json(
        {
          message: "Current Working Position is required.",
        },
        {
          status: 400,
        }
      );
    }

    if (!prc?.trim()) {
      return NextResponse.json(
        {
          message: "PRC Number is required.",
        },
        {
          status: 400,
        }
      );
    }

    if (!cnic?.trim()) {
      return NextResponse.json(
        {
          message: "CNIC Number is required.",
        },
        {
          status: 400,
        }
      );
    }

    if (!domicile?.trim()) {
      return NextResponse.json(
        {
          message: "Domicile is required.",
        },
        {
          status: 400,
        }
      );
    }

    if (!bio?.trim()) {
      return NextResponse.json(
        {
          message: "Bio is required.",
        },
        {
          status: 400,
        }
      );
    }

    if (!phoneNumber?.trim()) {
      return NextResponse.json(
        {
          message: "Phone Number is required.",
        },
        {
          status: 400,
        }
      );
    }

    // ==============================
    // TEXT VALIDATION
    // ==============================

    if (!startsWithAlphabet(currentPosition)) {
      return NextResponse.json(
        {
          message:
            "Current Working Position must start with an alphabet.",
        },
        {
          status: 400,
        }
      );
    }

    if (!startsWithAlphabet(domicile)) {
      return NextResponse.json(
        {
          message: "Domicile must start with an alphabet.",
        },
        {
          status: 400,
        }
      );
    }

    // ==============================
    // CNIC VALIDATION
    // ==============================

    if (!isValidCnic(cnic.trim())) {
      return NextResponse.json(
        {
          message:
            "Invalid CNIC. Use the format 42101-1234567-1.",
        },
        {
          status: 400,
        }
      );
    }

    // ==============================
    // PHONE VALIDATION
    // ==============================

    if (!isValidPhone(phoneNumber.trim())) {
      return NextResponse.json(
        {
          message:
            "Invalid phone number. Use 03001234567 or +923001234567.",
        },
        {
          status: 400,
        }
      );
    }

    // ==============================
    // CHECK EXISTING EXPERT PROFILE
    // ==============================

    const existingExpert = await prisma.expert.findUnique({
      where: {
        userId: numericUserId,
      },
    });

    if (existingExpert) {
      return NextResponse.json(
        {
          message: "Expert profile already exists.",
        },
        {
          status: 409,
        }
      );
    }

    // ==============================
    // CNIC DOCUMENT VALUES
    // ==============================
    // Prisma uses cnicFrontKey / cnicBackKey.
    //
    // If the frontend already sends keys, use them.
    // If it still sends the old URL names, use those
    // temporarily for compatibility.

    const frontKey =
      cnicFrontKey !== undefined
        ? cnicFrontKey
        : cnicFrontUrl !== undefined
        ? cnicFrontUrl
        : null;

    const backKey =
      cnicBackKey !== undefined
        ? cnicBackKey
        : cnicBackUrl !== undefined
        ? cnicBackUrl
        : null;

    // ==============================
    // CREATE EXPERT
    // ==============================

    const expert = await prisma.expert.create({
      data: {
        userId: numericUserId,

        currentPosition: currentPosition.trim(),
        prc: prc.trim(),
        cnic: cnic.trim(),
        domicile: domicile.trim(),
        bio: bio.trim(),
        phoneNumber: phoneNumber.trim(),

        achievements: achievements?.trim() || "",
        experience: experience?.trim() || "",
        education: education?.trim() || "",
        certifications: certifications?.trim() || "",
        skills: skills?.trim() || "",
        courses: courses?.trim() || "",

        // ==============================
        // CNIC DOCUMENTS
        // ==============================

        cnicFrontKey: frontKey,
        cnicBackKey: backKey,

        // ==============================
        // CNIC VERIFICATION
        // ==============================

        cnicVerificationStatus: "PENDING",
        cnicVerificationReason: null,
        cnicVerifiedAt: null,
      },
    });

    return NextResponse.json(
      {
        message: "Expert profile created successfully.",
        expert,
      },
      {
        status: 201,
      }
    );
  } catch (error) {
    console.error("CREATE EXPERT PROFILE ERROR:", error);

    return NextResponse.json(
      {
        message: "Failed to create profile.",
        error:
          error instanceof Error
            ? error.message
            : String(error),
      },
      {
        status: 500,
      }
    );
  }
}

// ==============================
// UPDATE EXPERT PROFILE
// ==============================

export async function PUT(req: Request) {
  try {
    const body = await req.json();

    const {
      userId,
      currentPosition,
      prc,
      cnic,
      domicile,
      bio,
      phoneNumber,
      achievements,
      experience,
      education,
      certifications,
      skills,
      courses,

      // CNIC document keys
      cnicFrontKey,
      cnicBackKey,

      // Compatibility with old frontend
      cnicFrontUrl,
      cnicBackUrl,
    } = body;

    // ==============================
    // USER ID
    // ==============================

    if (!userId || isNaN(Number(userId))) {
      return NextResponse.json(
        {
          message: "Valid User ID is required.",
        },
        {
          status: 400,
        }
      );
    }

    const numericUserId = Number(userId);

    // ==============================
    // REQUIRED FIELDS
    // ==============================

    if (!currentPosition?.trim()) {
      return NextResponse.json(
        {
          message: "Current Working Position is required.",
        },
        {
          status: 400,
        }
      );
    }

    if (!prc?.trim()) {
      return NextResponse.json(
        {
          message: "PRC Number is required.",
        },
        {
          status: 400,
        }
      );
    }

    if (!cnic?.trim()) {
      return NextResponse.json(
        {
          message: "CNIC Number is required.",
        },
        {
          status: 400,
        }
      );
    }

    if (!domicile?.trim()) {
      return NextResponse.json(
        {
          message: "Domicile is required.",
        },
        {
          status: 400,
        }
      );
    }

    if (!bio?.trim()) {
      return NextResponse.json(
        {
          message: "Bio is required.",
        },
        {
          status: 400,
        }
      );
    }

    if (!phoneNumber?.trim()) {
      return NextResponse.json(
        {
          message: "Phone Number is required.",
        },
        {
          status: 400,
        }
      );
    }

    // ==============================
    // TEXT VALIDATION
    // ==============================

    if (!startsWithAlphabet(currentPosition)) {
      return NextResponse.json(
        {
          message:
            "Current Working Position must start with an alphabet.",
        },
        {
          status: 400,
        }
      );
    }

    if (!startsWithAlphabet(domicile)) {
      return NextResponse.json(
        {
          message: "Domicile must start with an alphabet.",
        },
        {
          status: 400,
        }
      );
    }

    // ==============================
    // CNIC VALIDATION
    // ==============================

    if (!isValidCnic(cnic.trim())) {
      return NextResponse.json(
        {
          message:
            "Invalid CNIC. Use the format 42101-1234567-1.",
        },
        {
          status: 400,
        }
      );
    }

    // ==============================
    // PHONE VALIDATION
    // ==============================

    if (!isValidPhone(phoneNumber.trim())) {
      return NextResponse.json(
        {
          message:
            "Invalid phone number. Use 03001234567 or +923001234567.",
        },
        {
          status: 400,
        }
      );
    }

    // ==============================
    // CHECK EXISTING EXPERT
    // ==============================

    const existingExpert = await prisma.expert.findUnique({
      where: {
        userId: numericUserId,
      },
    });

    if (!existingExpert) {
      return NextResponse.json(
        {
          message: "Expert profile not found.",
        },
        {
          status: 404,
        }
      );
    }

    // ==============================
    // DOCUMENT UPDATE VALUES
    // ==============================

    const frontDocumentProvided =
      cnicFrontKey !== undefined ||
      cnicFrontUrl !== undefined;

    const backDocumentProvided =
      cnicBackKey !== undefined ||
      cnicBackUrl !== undefined;

    const frontKey =
      cnicFrontKey !== undefined
        ? cnicFrontKey
        : cnicFrontUrl !== undefined
        ? cnicFrontUrl
        : undefined;

    const backKey =
      cnicBackKey !== undefined
        ? cnicBackKey
        : cnicBackUrl !== undefined
        ? cnicBackUrl
        : undefined;

    // ==============================
    // UPDATE EXPERT
    // ==============================

    const expert = await prisma.expert.update({
      where: {
        userId: numericUserId,
      },

      data: {
        currentPosition: currentPosition.trim(),
        prc: prc.trim(),
        cnic: cnic.trim(),
        domicile: domicile.trim(),
        bio: bio.trim(),
        phoneNumber: phoneNumber.trim(),

        achievements: achievements?.trim() || "",
        experience: experience?.trim() || "",
        education: education?.trim() || "",
        certifications: certifications?.trim() || "",
        skills: skills?.trim() || "",
        courses: courses?.trim() || "",

        // ==============================
        // CNIC DOCUMENTS
        // ==============================

        ...(frontDocumentProvided && {
          cnicFrontKey: frontKey || null,
        }),

        ...(backDocumentProvided && {
          cnicBackKey: backKey || null,
        }),

        // ==============================
        // RESET VERIFICATION
        // ==============================
        // If either CNIC document changes,
        // verification goes back to PENDING.

        ...(frontDocumentProvided ||
        backDocumentProvided
          ? {
              cnicVerificationStatus: "PENDING",
              cnicVerificationReason: null,
              cnicVerifiedAt: null,
            }
          : {}),
      },
    });

    return NextResponse.json({
      message: "Profile updated successfully.",
      expert,
    });
  } catch (error) {
    console.error("UPDATE EXPERT PROFILE ERROR:", error);

    return NextResponse.json(
      {
        message: "Failed to update profile.",
        error:
          error instanceof Error
            ? error.message
            : String(error),
      },
      {
        status: 500,
      }
    );
  }
}