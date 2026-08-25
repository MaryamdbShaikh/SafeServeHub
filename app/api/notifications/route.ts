import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);

    const userIdParam = searchParams.get("userId");

    if (!userIdParam) {
      return NextResponse.json(
        {
          message: "User ID is required.",
        },
        {
          status: 400,
        }
      );
    }

    const userId = Number(userIdParam);

    if (Number.isNaN(userId)) {
      return NextResponse.json(
        {
          message: "Invalid user ID.",
        },
        {
          status: 400,
        }
      );
    }

    const notifications = await prisma.notification.findMany({
      where: {
        userId: userId,
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    return NextResponse.json(notifications);
  } catch (error) {
    console.error("NOTIFICATIONS API ERROR:", error);

    return NextResponse.json(
      {
        message: "Failed to load notifications.",
      },
      {
        status: 500,
      }
    );
  }
}