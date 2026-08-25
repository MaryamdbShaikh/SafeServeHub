import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";

export async function DELETE(req: Request) {
  try {
    const { id } = await req.json();

    await prisma.requirement.delete({
      where: {
        id,
      },
    });

    return NextResponse.json({
      message: "Requirement deleted successfully.",
    });
  } catch (error) {
    console.error(error);

    return NextResponse.json(
      {
        message: "Failed to delete requirement.",
      },
      {
        status: 500,
      }
    );
  }
}