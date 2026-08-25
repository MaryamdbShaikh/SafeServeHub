import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";

export async function POST(req: Request) {
  try {
    const body = await req.json();

    console.log("Dashboard Request:", body);

    const fbo = await prisma.fBO.findUnique({
      where: {
        id: Number(body.fboId),
      },
      include: {
        requirements: {
          orderBy: {
            createdAt: "desc",
          },
        },
      },
    });

    if (!fbo) {
      return NextResponse.json(
        {
          message: "FBO not found.",
        },
        {
          status: 404,
        }
      );
    }

    console.log("FBO Found:", fbo.id);
    console.log(
      "Active Requirements:",
      fbo.requirements.length
    );

    return NextResponse.json({
      activeRequirements: fbo.requirements.length,
      hiredExperts: 0,
      requirements: fbo.requirements,
    });
  } catch (error) {
    console.error("Dashboard Error:", error);

    return NextResponse.json(
      {
        message: "Something went wrong.",
      },
      {
        status: 500,
      }
    );
  }
}