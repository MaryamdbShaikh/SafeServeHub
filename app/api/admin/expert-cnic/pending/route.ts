import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { supabaseAdmin } from "@/lib/supabaseAdmin";

export const runtime = "nodejs";

export async function GET() {
  try {
    // ==========================================
    // GET PENDING EXPERT CNICs
    // ==========================================

    const expertList = await prisma.expert.findMany({
      where: {
        cnicVerificationStatus: "PENDING",
      },

      orderBy: {
        id: "desc",
      },

      select: {
        id: true,

        currentPosition: true,
        prc: true,
        cnic: true,
        domicile: true,
        bio: true,
        phoneNumber: true,

        achievements: true,
        experience: true,
        education: true,
        certifications: true,
        skills: true,
        courses: true,

        cnicFrontKey: true,
        cnicBackKey: true,

        cnicVerificationStatus: true,
        cnicVerificationReason: true,
        cnicVerifiedAt: true,

        user: {
          select: {
            id: true,
            fullName: true,
            email: true,
          },
        },
      },
    });

    // ==========================================
    // CREATE SIGNED URLS FOR CNIC IMAGES
    // ==========================================

    const data = await Promise.all(
      expertList.map(async (expert) => {
        let frontUrl: string | null = null;
        let backUrl: string | null = null;

        // --------------------------------------
        // FRONT IMAGE
        // --------------------------------------

        if (expert.cnicFrontKey) {
          const { data: signedData, error } =
            await supabaseAdmin.storage
              .from("cnic-documents")
              .createSignedUrl(
                expert.cnicFrontKey,
                60 * 10
              );

          if (error) {
            console.error(
              "EXPERT CNIC FRONT SIGNED URL ERROR:",
              error
            );
          }

          frontUrl =
            signedData?.signedUrl ?? null;
        }

        // --------------------------------------
        // BACK IMAGE
        // --------------------------------------

        if (expert.cnicBackKey) {
          const { data: signedData, error } =
            await supabaseAdmin.storage
              .from("cnic-documents")
              .createSignedUrl(
                expert.cnicBackKey,
                60 * 10
              );

          if (error) {
            console.error(
              "EXPERT CNIC BACK SIGNED URL ERROR:",
              error
            );
          }

          backUrl =
            signedData?.signedUrl ?? null;
        }

        return {
          ...expert,
          frontUrl,
          backUrl,
        };
      })
    );

    // ==========================================
    // RESPONSE
    // ==========================================

    return NextResponse.json({
      success: true,
      count: data.length,
      data,
    });
  } catch (error) {
    console.error(
      "ADMIN EXPERT PENDING CNIC ERROR:",
      error
    );

    return NextResponse.json(
      {
        success: false,
        message:
          "Failed to fetch pending Expert CNICs.",
      },
      {
        status: 500,
      }
    );
  }
}