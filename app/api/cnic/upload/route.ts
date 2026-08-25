import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { supabaseAdmin } from "@/lib/supabaseAdmin";
import { getSession } from "@/lib/auth";
import { rateLimit } from "@/lib/rateLimit";

export const runtime = "nodejs";

const MAX_FILE_SIZE = 5 * 1024 * 1024;

const ALLOWED_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
];

type CnicSide = "front" | "back";

function isValidSide(value: string): value is CnicSide {
  return value === "front" || value === "back";
}

function getFileExtension(type: string): string | null {
  switch (type) {
    case "image/jpeg":
      return "jpg";

    case "image/png":
      return "png";

    case "image/webp":
      return "webp";

    default:
      return null;
  }
}

export async function POST(req: Request) {
  try {
    // ==========================================
    // 1. GET SECURE SESSION
    // ==========================================

    const session = await getSession();

    if (!session) {
      return NextResponse.json(
        {
          success: false,
          message: "Authentication required.",
        },
        { status: 401 }
      );
    }

    // ==========================================
    // 2. ONLY EXPERTS CAN USE THIS API
    // ==========================================

    if (session.role !== "EXPERT") {
      return NextResponse.json(
        {
          success: false,
          message: "Only experts can upload CNIC documents.",
        },
        { status: 403 }
      );
    }

    const userId = session.userId;

    // ==========================================
    // 3. RATE LIMIT CNIC UPLOADS
    // ==========================================

    const rateLimitResult = rateLimit(
      `cnic-upload:${userId}`,
      5,
      15 * 60 * 1000
    );

    if (!rateLimitResult.success) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Too many CNIC upload attempts. Please try again later.",
        },
        {
          status: 429,
          headers: {
            "Retry-After": String(
              rateLimitResult.retryAfter
            ),
          },
        }
      );
    }

    // ==========================================
    // 4. READ FORM DATA
    // ==========================================

    const formData = await req.formData();

    const sideValue = formData.get("side");
    const fileValue = formData.get("file");

    // ==========================================
    // 5. VALIDATE CNIC SIDE
    // ==========================================

    if (
      typeof sideValue !== "string" ||
      !isValidSide(sideValue)
    ) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Invalid CNIC side. Use 'front' or 'back'.",
        },
        { status: 400 }
      );
    }

    // ==========================================
    // 6. VALIDATE FILE
    // ==========================================

    if (!(fileValue instanceof File)) {
      return NextResponse.json(
        {
          success: false,
          message: "CNIC image is required.",
        },
        { status: 400 }
      );
    }

    const file = fileValue;

    // ==========================================
    // 7. VALIDATE FILE TYPE
    // ==========================================

    if (!ALLOWED_TYPES.includes(file.type)) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Invalid file type. Only JPG, PNG, and WebP images are allowed.",
        },
        { status: 400 }
      );
    }

    // ==========================================
    // 8. VALIDATE FILE SIZE
    // ==========================================

    if (file.size <= 0) {
      return NextResponse.json(
        {
          success: false,
          message: "The uploaded file is empty.",
        },
        { status: 400 }
      );
    }

    if (file.size > MAX_FILE_SIZE) {
      return NextResponse.json(
        {
          success: false,
          message:
            "CNIC image must be 5 MB or smaller.",
        },
        { status: 400 }
      );
    }

    // ==========================================
    // 9. GET EXTENSION
    // ==========================================

    const extension = getFileExtension(file.type);

    if (!extension) {
      return NextResponse.json(
        {
          success: false,
          message: "Unsupported image format.",
        },
        { status: 400 }
      );
    }

    // ==========================================
    // 10. GET EXPERT PROFILE
    // ==========================================

    const expert = await prisma.expert.findUnique({
      where: {
        userId,
      },
      select: {
        id: true,
        cnicFrontKey: true,
        cnicBackKey: true,
        cnicVerificationStatus: true,
        cnicVerificationReason: true,
      },
    });

    if (!expert) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Expert profile must be created before uploading CNIC.",
        },
        { status: 400 }
      );
    }

    // ==========================================
    // 11. PREVENT DUPLICATE UPLOADS
    // ==========================================

    const existingKey =
      sideValue === "front"
        ? expert.cnicFrontKey
        : expert.cnicBackKey;

    if (
      existingKey &&
      expert.cnicVerificationStatus !== "REJECTED"
    ) {
      return NextResponse.json(
        {
          success: false,
          message:
            `CNIC ${sideValue} image has already been uploaded.`,
          status: expert.cnicVerificationStatus,
        },
        { status: 409 }
      );
    }

    // ==========================================
    // 12. CREATE SECURE STORAGE PATH
    // ==========================================

    const storagePath =
      `expert/${userId}/cnic-${sideValue}-${Date.now()}.${extension}`;

    // ==========================================
    // 13. CONVERT FILE TO BUFFER
    // ==========================================

    const arrayBuffer = await file.arrayBuffer();
    const fileBuffer = Buffer.from(arrayBuffer);

    // ==========================================
    // 14. UPLOAD TO SUPABASE STORAGE
    // ==========================================

    const { error: uploadError } =
      await supabaseAdmin.storage
        .from("cnic-documents")
        .upload(
          storagePath,
          fileBuffer,
          {
            contentType: file.type,
            upsert: false,
          }
        );

    if (uploadError) {
      console.error(
        "SUPABASE CNIC UPLOAD ERROR:",
        uploadError
      );

      return NextResponse.json(
        {
          success: false,
          message:
            "Failed to upload CNIC document.",
        },
        { status: 500 }
      );
    }

    // ==========================================
    // 15. UPDATE EXPERT PROFILE
    // ==========================================

    await prisma.expert.update({
      where: {
        userId,
      },
      data: {
        ...(sideValue === "front"
          ? {
              cnicFrontKey: storagePath,
            }
          : {
              cnicBackKey: storagePath,
            }),

        cnicVerificationStatus: "PENDING",
        cnicVerificationReason: null,
        cnicVerifiedAt: null,
      },
    });

    // ==========================================
    // 16. SUCCESS RESPONSE
    // ==========================================

    return NextResponse.json(
      {
        success: true,
        message:
          `CNIC ${sideValue} image uploaded successfully.`,
        side: sideValue,
        status: "PENDING",
      },
      { status: 201 }
    );
  } catch (error) {
    console.error(
      "CNIC UPLOAD ERROR:",
      error
    );

    return NextResponse.json(
      {
        success: false,
        message:
          "Something went wrong while uploading the CNIC.",
      },
      { status: 500 }
    );
  }
}