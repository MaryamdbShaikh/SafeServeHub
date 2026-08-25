import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";

export async function GET() {
  try {
    const experts = await prisma.expert.findMany({
      include: {
        user: {
          select: {
            id: true,
            fullName: true,
            email: true,
            role: true,
          },
        },
      },
      orderBy: {
        id: "desc",
      },
    });

    return NextResponse.json(experts);
  } catch (error) {
    console.error("GET EXPERTS ERROR:", error);

    return NextResponse.json(
      {
        message: "Failed to load experts.",
      },
      {
        status: 500,
      }
    );
  }
}