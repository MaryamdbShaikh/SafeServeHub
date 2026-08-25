import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";

export async function POST(req: Request) {
  try {
    const body = await req.json();

    console.log("FBO BODY RECEIVED:", body);

    // ==============================
    // BASIC VALIDATION
    // ==============================

    if (!body.userId) {
      return NextResponse.json(
        {
          message: "User ID is required.",
        },
        {
          status: 400,
        }
      );
    }

    if (!body.businessName?.trim()) {
      return NextResponse.json(
        {
          message: "Business name is required.",
        },
        {
          status: 400,
        }
      );
    }

    if (!body.businessType?.trim()) {
      return NextResponse.json(
        {
          message: "Business type is required.",
        },
        {
          status: 400,
        }
      );
    }

    if (!body.cnic?.trim()) {
      return NextResponse.json(
        {
          message: "CNIC is required.",
        },
        {
          status: 400,
        }
      );
    }

    if (!/^\d{5}-\d{7}-\d$/.test(body.cnic.trim())) {
      return NextResponse.json(
        {
          message: "CNIC must be in format 42101-1234567-1.",
        },
        {
          status: 400,
        }
      );
    }

    if (!body.city?.trim()) {
      return NextResponse.json(
        {
          message: "City is required.",
        },
        {
          status: 400,
        }
      );
    }

    if (!body.address?.trim()) {
      return NextResponse.json(
        {
          message: "Business address is required.",
        },
        {
          status: 400,
        }
      );
    }

    if (!body.phoneNumber?.trim()) {
      return NextResponse.json(
        {
          message: "Phone number is required.",
        },
        {
          status: 400,
        }
      );
    }

    // ==============================
    // CHECK USER
    // ==============================

    const user = await prisma.user.findUnique({
      where: {
        id: Number(body.userId),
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
    // CHECK IF FBO PROFILE ALREADY EXISTS
    // ==============================

    const existingFBO = await prisma.fBO.findUnique({
      where: {
        userId: Number(body.userId),
      },
    });

    if (existingFBO) {
      return NextResponse.json(
        {
          message: "FBO profile already exists.",
        },
        {
          status: 409,
        }
      );
    }

    // ==============================
    // CNIC DOCUMENT KEYS
    // ==============================
    //
    // Prisma uses:
    // cnicFrontKey
    // cnicBackKey
    //
    // We also accept the old URL names temporarily
    // so the frontend does not immediately break
    // if it is still sending them.
    //

    const cnicFrontKey =
      body.cnicFrontKey !== undefined
        ? body.cnicFrontKey
        : body.cnicFrontUrl !== undefined
        ? body.cnicFrontUrl
        : null;

    const cnicBackKey =
      body.cnicBackKey !== undefined
        ? body.cnicBackKey
        : body.cnicBackUrl !== undefined
        ? body.cnicBackUrl
        : null;

    // ==============================
    // CREATE FBO PROFILE
    // ==============================

    const fbo = await prisma.fBO.create({
      data: {
        userId: Number(body.userId),

        businessName: body.businessName.trim(),

        businessType: body.businessType.trim(),

        cnic: body.cnic.trim(),

        city: body.city.trim(),

        address: body.address.trim(),

        phoneNumber: body.phoneNumber.trim(),

        // ==============================
        // CNIC DOCUMENTS
        // ==============================

        cnicFrontKey: cnicFrontKey,

        cnicBackKey: cnicBackKey,

        // ==============================
        // CNIC VERIFICATION
        // ==============================

        // New FBO profiles start as PENDING.
        cnicVerificationStatus: "PENDING",

        cnicVerificationReason: null,

        cnicVerifiedAt: null,
      },
    });

    // ==============================
    // RESPONSE
    // ==============================

    return NextResponse.json(
      {
        message: "FBO profile created successfully.",
        fbo,
      },
      {
        status: 201,
      }
    );
  } catch (error) {
    console.error("FBO ERROR:", error);

    return NextResponse.json(
      {
        message:
          error instanceof Error
            ? error.message
            : "Failed to create FBO profile.",
      },
      {
        status: 500,
      }
    );
  }
}