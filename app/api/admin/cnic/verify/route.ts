import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export const runtime = "nodejs";

type VerificationAction = "VERIFY" | "REJECT";

export async function POST(req: Request) {
  try {
    const body = await req.json();

    const fboId = Number(body.fboId);
    const action = body.action as VerificationAction;
    const reason =
      typeof body.reason === "string"
        ? body.reason.trim()
        : "";

    // ==============================
    // BASIC VALIDATION
    // ==============================

    if (!Number.isInteger(fboId) || fboId <= 0) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid FBO ID.",
        },
        { status: 400 }
      );
    }

    if (action !== "VERIFY" && action !== "REJECT") {
      return NextResponse.json(
        {
          success: false,
          message: "Action must be VERIFY or REJECT.",
        },
        { status: 400 }
      );
    }

    if (action === "REJECT" && !reason) {
      return NextResponse.json(
        {
          success: false,
          message: "A rejection reason is required.",
        },
        { status: 400 }
      );
    }

    // ==============================
    // FIND FBO
    // ==============================

    const fbo = await prisma.fBO.findUnique({
      where: {
        id: fboId,
      },
      select: {
        id: true,
        cnicFrontKey: true,
        cnicBackKey: true,
        cnicVerificationStatus: true,
      },
    });

    if (!fbo) {
      return NextResponse.json(
        {
          success: false,
          message: "FBO not found.",
        },
        { status: 404 }
      );
    }

    // ==============================
    // CHECK CNIC FILES
    // ==============================

    if (!fbo.cnicFrontKey || !fbo.cnicBackKey) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Both CNIC front and back images must be uploaded before verification.",
        },
        { status: 400 }
      );
    }

    // ==============================
    // ONLY PENDING CAN BE PROCESSED
    // ==============================

    if (fbo.cnicVerificationStatus !== "PENDING") {
      return NextResponse.json(
        {
          success: false,
          message: `CNIC is already ${fbo.cnicVerificationStatus}.`,
        },
        { status: 409 }
      );
    }

    // ==============================
    // VERIFY
    // ==============================

    if (action === "VERIFY") {
      const updatedFbo = await prisma.fBO.update({
        where: {
          id: fboId,
        },
        data: {
          cnicVerificationStatus: "VERIFIED",
          cnicVerificationReason: null,
          cnicVerifiedAt: new Date(),
        },
        select: {
          id: true,
          cnicVerificationStatus: true,
          cnicVerificationReason: true,
          cnicVerifiedAt: true,
        },
      });

      return NextResponse.json({
        success: true,
        message: "CNIC verified successfully.",
        data: updatedFbo,
      });
    }

    // ==============================
    // REJECT
    // ==============================

    const updatedFbo = await prisma.fBO.update({
      where: {
        id: fboId,
      },
      data: {
        cnicVerificationStatus: "REJECTED",
        cnicVerificationReason: reason,
        cnicVerifiedAt: null,
      },
      select: {
        id: true,
        cnicVerificationStatus: true,
        cnicVerificationReason: true,
        cnicVerifiedAt: true,
      },
    });

    return NextResponse.json({
      success: true,
      message: "CNIC rejected successfully.",
      data: updatedFbo,
    });
  } catch (error) {
    console.error("ADMIN CNIC VERIFICATION ERROR:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Failed to process CNIC verification.",
      },
      { status: 500 }
    );
  }
}