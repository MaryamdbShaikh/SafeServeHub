import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { rateLimit } from "@/lib/rateLimit";

export async function GET() {
  return NextResponse.json({
    success: true,
    message: "Register API is working",
  });
}

export async function POST(req: Request) {
  try {
    const forwardedFor =
  req.headers.get("x-forwarded-for");

const ip =
  forwardedFor?.split(",")[0]?.trim() ||
  req.headers.get("x-real-ip") ||
  "unknown";

const rateLimitResult = rateLimit(
  `register:${ip}`,
  3,
  60 * 60 * 1000
);

if (!rateLimitResult.success) {
  return NextResponse.json(
    {
      success: false,
      message:
        "Too many registration attempts. Please try again later.",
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
    const body = await req.json();

    const { fullName, email, password, role } = body;

    // ==============================
    // VALIDATION
    // ==============================

    if (!fullName || !email || !password || !role) {
      return NextResponse.json(
        {
          success: false,
          message: "Full name, email, password and role are required.",
        },
        { status: 400 }
      );
    }

    if (role !== "FBO" && role !== "EXPERT") {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid role. Role must be FBO or EXPERT.",
        },
        { status: 400 }
      );
    }

    if (password.length < 6) {
      return NextResponse.json(
        {
          success: false,
          message: "Password must be at least 6 characters long.",
        },
        { status: 400 }
      );
    }

    // Normalize email
    const normalizedEmail = email.trim().toLowerCase();

    // ==============================
    // CHECK DUPLICATE EMAIL
    // ==============================

    const existingUser = await prisma.user.findUnique({
      where: {
        email: normalizedEmail,
      },
    });

    if (existingUser) {
      return NextResponse.json(
        {
          success: false,
          message: "An account with this email already exists.",
        },
        { status: 409 }
      );
    }

    // ==============================
    // HASH PASSWORD
    // ==============================

    const hashedPassword = await bcrypt.hash(password, 10);

    // ==============================
    // CREATE USER
    // ==============================

    const user = await prisma.user.create({
      data: {
        fullName: fullName.trim(),
        email: normalizedEmail,
        password: hashedPassword,
        role,
      },
      select: {
        id: true,
        fullName: true,
        email: true,
        role: true,
        createdAt: true,
      },
    });

    // ==============================
    // SUCCESS
    // ==============================

    return NextResponse.json(
      {
        success: true,
        message: "Registration successful.",
        user,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("REGISTER ERROR:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Something went wrong while registering.",
      },
      { status: 500 }
    );
  }
}