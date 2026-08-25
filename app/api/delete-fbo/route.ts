import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";

export async function GET() {
  await prisma.fBO.delete({
    where: {
      userId: 4,
    },
  });

  return NextResponse.json({
    message: "Deleted",
  });
}