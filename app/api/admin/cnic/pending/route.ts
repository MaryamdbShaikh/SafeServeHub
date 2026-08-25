import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { supabaseAdmin } from "@/lib/supabaseAdmin";

export const runtime = "nodejs";

export async function GET() {
  try {
    const fboList = await prisma.fBO.findMany({
      where: {
        cnicVerificationStatus: "PENDING",
      },
      orderBy: {
        id: "desc",
      },
      select: {
        id: true,
        businessName: true,
        businessType: true,
        cnic: true,
        city: true,
        address: true,
        phoneNumber: true,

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

    const data = await Promise.all(
      fboList.map(async (fbo) => {
        let frontUrl: string | null = null;
        let backUrl: string | null = null;

        if (fbo.cnicFrontKey) {
          const { data } =
            await supabaseAdmin.storage
              .from("cnic-documents")
              .createSignedUrl(
                fbo.cnicFrontKey,
                60 * 10
              );

          frontUrl = data?.signedUrl ?? null;
        }

        if (fbo.cnicBackKey) {
          const { data } =
            await supabaseAdmin.storage
              .from("cnic-documents")
              .createSignedUrl(
                fbo.cnicBackKey,
                60 * 10
              );

          backUrl = data?.signedUrl ?? null;
        }

        return {
          ...fbo,
          frontUrl,
          backUrl,
        };
      })
    );

    return NextResponse.json({
      success: true,
      count: data.length,
      data,
    });
  } catch (error) {
    console.error("ADMIN PENDING CNIC ERROR:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Failed to fetch pending CNICs.",
      },
      { status: 500 }
    );
  }
}