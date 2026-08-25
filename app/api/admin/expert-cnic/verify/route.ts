import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export const runtime = "nodejs";

type VerificationAction = "VERIFY" | "REJECT";

export async function POST(req: Request) {
  try {
    const body = await req.json();

    const expertId = Number(body.expertId);
    const action = body.action as VerificationAction;

    const reason =
      typeof body.reason === "string"
        ? body.reason.trim()
        : "";

    // ==========================================
    // BASIC VALIDATION
    // ==========================================

    if (!Number.isInteger(expertId) || expertId <= 0) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid Expert ID.",
        },
        { status: 400 }
      );
    }

    if (action !== "VERIFY" && action !== "REJECT") {
      return NextResponse.json(
        {
          success: false,
          message:
            "Action must be VERIFY or REJECT.",
        },
        { status: 400 }
      );
    }

    if (action === "REJECT" && !reason) {
      return NextResponse.json(
        {
          success: false,
          message:
            "A rejection reason is required.",
        },
        { status: 400 }
      );
    }

    // ==========================================
    // FIND EXPERT
    // ==========================================

    const expert = await prisma.expert.findUnique({
      where: {
        id: expertId,
      },

      select: {
        id: true,
        cnicFrontKey: true,
        cnicBackKey: true,
        cnicVerificationStatus: true,
      },
    });

    if (!expert) {
      return NextResponse.json(
        {
          success: false,
          message: "Expert not found.",
        },
        { status: 404 }
      );
    }

    // ==========================================
    // CHECK BOTH CNIC FILES
    // ==========================================

    if (
      !expert.cnicFrontKey ||
      !expert.cnicBackKey
    ) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Both CNIC front and back images must be uploaded before verification.",
        },
        { status: 400 }
      );
    }

    // ==========================================
    // ONLY PENDING CAN BE PROCESSED
    // ==========================================

    if (
      expert.cnicVerificationStatus !==
      "PENDING"
    ) {
      return NextResponse.json(
        {
          success: false,
          message: `CNIC is already ${expert.cnicVerificationStatus}.`,
        },
        { status: 409 }
      );
    }

    // ==========================================
    // VERIFY EXPERT CNIC
    // ==========================================

    if (action === "VERIFY") {
      const updatedExpert =
        await prisma.expert.update({
          where: {
            id: expertId,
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
        message:
          "Expert CNIC verified successfully.",
        data: updatedExpert,
      });
    }

    // ==========================================
    // REJECT EXPERT CNIC
    // ==========================================

    const updatedExpert =
      await prisma.expert.update({
        where: {
          id: expertId,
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
      message:
        "Expert CNIC rejected successfully.",
      data: updatedExpert,
    });
  } catch (error) {
    console.error(
      "ADMIN EXPERT CNIC VERIFICATION ERROR:",
      error
    );

    return NextResponse.json(
      {
        success: false,
        message:
          "Failed to process Expert CNIC verification.",
      },
      { status: 500 }
    );
  }
}