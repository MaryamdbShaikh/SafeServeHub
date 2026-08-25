import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";
import { rateLimit } from "@/lib/rateLimit";
import { getSession } from "@/lib/auth";

export const runtime = "nodejs";

export async function GET(req: Request) {
  try {
    // ==========================================
    // RATE LIMIT
    // ==========================================

    const forwardedFor = req.headers.get("x-forwarded-for");

    const ip =
      forwardedFor?.split(",")[0]?.trim() ||
      req.headers.get("x-real-ip") ||
      "unknown";

    const rateLimitResult = rateLimit(
      `expert-requirements:${ip}`,
      60,
      60 * 1000
    );

    if (!rateLimitResult.success) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Too many requests. Please try again later.",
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
    // CHECK SECURE SESSION
    // ==========================================

    const session = await getSession();

    if (!session) {
      return NextResponse.json(
        {
          success: false,
          message: "Authentication required.",
        },
        {
          status: 401,
        }
      );
    }

    // ==========================================
    // ONLY EXPERTS CAN ACCESS THIS API
    // ==========================================

    if (session.role !== "EXPERT") {
      return NextResponse.json(
        {
          success: false,
          message: "Expert access required.",
        },
        {
          status: 403,
        }
      );
    }

    // ==========================================
    // VERIFY USER STILL EXISTS
    // ==========================================

    const expert = await prisma.expert.findUnique({
      where: {
        userId: session.userId,
      },
      select: {
        id: true,
        userId: true,
      },
    });

    if (!expert) {
      return NextResponse.json(
        {
          success: false,
          message: "Expert profile not found.",
        },
        {
          status: 404,
        }
      );
    }

    // ==========================================
    // FETCH REQUIREMENTS
    // ==========================================

    const requirements =
      await prisma.requirement.findMany({
        include: {
          fbo: {
            select: {
              id: true,
              businessName: true,
              businessType: true,
              city: true,
            },
          },
        },

        orderBy: {
          createdAt: "desc",
        },
      });

    // ==========================================
    // RESPONSE
    // ==========================================

    return NextResponse.json({
      success: true,
      requirements,
    });
  } catch (error) {
    console.error(
      "EXPERT DASHBOARD ERROR:",
      error
    );

    return NextResponse.json(
      {
        success: false,
        message: "Something went wrong.",
      },
      {
        status: 500,
      }
    );
  }
}