import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";

export const runtime = "nodejs";

export async function GET() {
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
    // 2. CHECK ROLE
    // ==========================================

    if (session.role !== "EXPERT") {
      return NextResponse.json(
        {
          success: false,
          message: "Only experts can access CNIC status.",
        },
        { status: 403 }
      );
    }

    // ==========================================
    // 3. GET EXPERT USING SESSION USER ID
    // ==========================================

    const expert = await prisma.expert.findUnique({
      where: {
        userId: session.userId,
      },
      select: {
        cnicFrontKey: true,
        cnicBackKey: true,
        cnicVerificationStatus: true,
        cnicVerificationReason: true,
        cnicVerifiedAt: true,
      },
    });

    // ==========================================
    // 4. CHECK EXPERT PROFILE
    // ==========================================

    if (!expert) {
      return NextResponse.json(
        {
          success: false,
          message: "Expert profile not found.",
        },
        { status: 404 }
      );
    }

    // ==========================================
    // 5. RETURN CNIC STATUS
    // ==========================================

    return NextResponse.json({
      success: true,
      data: {
        hasFront: Boolean(expert.cnicFrontKey),
        hasBack: Boolean(expert.cnicBackKey),
        status: expert.cnicVerificationStatus,
        reason: expert.cnicVerificationReason,
        verifiedAt: expert.cnicVerifiedAt,
      },
    });
  } catch (error) {
    console.error("EXPERT CNIC STATUS ERROR:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Failed to load CNIC status.",
      },
      { status: 500 }
    );
  }
}