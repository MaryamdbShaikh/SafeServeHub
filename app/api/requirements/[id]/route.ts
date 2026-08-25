import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";

// =========================
// GET SINGLE REQUIREMENT
// =========================
export async function GET(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    const requirement = await prisma.requirement.findUnique({
      where: {
        id: Number(id),
      },
      include: {
        fbo: {
          include: {
            user: {
              select: {
                fullName: true,
                email: true,
              },
            },
          },
        },
      },
    });

    if (!requirement) {
      return NextResponse.json(
        {
          message: "Requirement not found.",
        },
        {
          status: 404,
        }
      );
    }

    return NextResponse.json(requirement);
  } catch (error) {
    console.error(error);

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

// =========================
// UPDATE REQUIREMENT
// =========================
export async function PUT(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    const body = await req.json();

    const requirement = await prisma.requirement.update({
      where: {
        id: Number(id),
      },
      data: {
        title: body.title,
        category: body.category,
        description: body.description,
        budget: body.budget
          ? parseFloat(body.budget)
          : null,
        deadline: body.deadline
          ? new Date(body.deadline)
          : null,
      },
      include: {
        fbo: {
          include: {
            user: {
              select: {
                fullName: true,
                email: true,
              },
            },
          },
        },
      },
    });

    return NextResponse.json({
      message: "Requirement updated successfully.",
      requirement,
    });
  } catch (error) {
    console.error(error);

    return NextResponse.json(
      {
        message: "Update failed.",
      },
      {
        status: 500,
      }
    );
  }
}