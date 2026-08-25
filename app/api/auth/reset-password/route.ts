import { NextResponse } from "next/server";
import crypto from "crypto";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";

export const runtime = "nodejs";

export async function POST(req: Request) {
  try {
    const body = await req.json();

    const token = body.token?.trim();
    const password = body.password;

    // ==========================================
    // VALIDATION
    // ==========================================

    if (!token || !password) {
      return NextResponse.json(
        {
          success: false,
          message: "Reset token and new password are required.",
        },
        { status: 400 }
      );
    }

    if (password.length < 8) {
      return NextResponse.json(
        {
          success: false,
          message: "Password must be at least 8 characters long.",
        },
        { status: 400 }
      );
    }

    // ==========================================
    // HASH RESET TOKEN
    // ==========================================

    const hashedToken = crypto
      .createHash("sha256")
      .update(token)
      .digest("hex");

    // ==========================================
    // FIND RESET TOKEN
    // ==========================================

    const resetToken =
      await prisma.passwordResetToken.findUnique({
        where: {
          token: hashedToken,
        },
      });

    if (!resetToken) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Invalid or expired password reset link.",
        },
        { status: 400 }
      );
    }

    // ==========================================
    // CHECK IF TOKEN WAS ALREADY USED
    // ==========================================

    if (resetToken.used) {
      return NextResponse.json(
        {
          success: false,
          message:
            "This password reset link has already been used.",
        },
        { status: 400 }
      );
    }

    // ==========================================
    // CHECK TOKEN EXPIRATION
    // ==========================================

    if (new Date() >= resetToken.expiresAt) {
      await prisma.passwordResetToken.update({
        where: {
          id: resetToken.id,
        },
        data: {
          used: true,
        },
      });

      return NextResponse.json(
        {
          success: false,
          message:
            "This password reset link has expired. Please request a new one.",
        },
        { status: 400 }
      );
    }

    // ==========================================
    // HASH NEW PASSWORD
    // ==========================================

    const hashedPassword = await bcrypt.hash(
      password,
      12
    );

    // ==========================================
    // UPDATE PASSWORD + USE TOKEN
    // ==========================================

    await prisma.$transaction([
      prisma.user.update({
        where: {
          id: resetToken.userId,
        },
        data: {
          password: hashedPassword,
        },
      }),

      prisma.passwordResetToken.update({
        where: {
          id: resetToken.id,
        },
        data: {
          used: true,
        },
      }),
    ]);

    // ==========================================
    // INVALIDATE OTHER RESET TOKENS
    // ==========================================

    await prisma.passwordResetToken.updateMany({
      where: {
        userId: resetToken.userId,
        used: false,
      },
      data: {
        used: true,
      },
    });

    return NextResponse.json({
      success: true,
      message:
        "Password reset successfully. You can now login with your new password.",
    });
  } catch (error) {
    console.error(
      "RESET PASSWORD ERROR:",
      error
    );

    return NextResponse.json(
      {
        success: false,
        message:
          "Something went wrong while resetting your password.",
      },
      { status: 500 }
    );
  }
}