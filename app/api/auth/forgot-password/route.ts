import { NextResponse } from "next/server";
import crypto from "crypto";
import nodemailer from "nodemailer";
import { prisma } from "@/lib/prisma";

export const runtime = "nodejs";

const RESET_TOKEN_EXPIRY = 15 * 60 * 1000; // 15 minutes

const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

export async function POST(req: Request) {
  try {
    const body = await req.json();

    const email = body.email?.trim().toLowerCase();

    if (!email) {
      return NextResponse.json(
        {
          success: false,
          message: "Please enter your email address.",
        },
        { status: 400 }
      );
    }

    /*
     * Always return the same message whether the
     * account exists or not. This prevents attackers
     * from checking which emails are registered.
     */
    const genericMessage =
      "If an account exists with this email, a password reset link has been sent.";

    const user = await prisma.user.findUnique({
      where: {
        email,
      },
      select: {
        id: true,
        fullName: true,
        email: true,
      },
    });

    if (!user) {
      return NextResponse.json({
        success: true,
        message: genericMessage,
      });
    }

    /*
     * Invalidate any previous unused reset tokens
     * for this user.
     */
    await prisma.passwordResetToken.updateMany({
      where: {
        userId: user.id,
        used: false,
      },
      data: {
        used: true,
      },
    });

    /*
     * Generate a cryptographically secure token.
     *
     * We store the HASH in the database and only send
     * the original token through the email link.
     */
    const rawToken = crypto.randomBytes(32).toString("hex");

    const hashedToken = crypto
      .createHash("sha256")
      .update(rawToken)
      .digest("hex");

    const expiresAt = new Date(
      Date.now() + RESET_TOKEN_EXPIRY
    );

    await prisma.passwordResetToken.create({
      data: {
        token: hashedToken,
        expiresAt,
        used: false,
        userId: user.id,
      },
    });

    const appUrl =
      process.env.APP_URL || "http://localhost:3000";

    const resetLink =
      `${appUrl}/reset-password?token=${encodeURIComponent(rawToken)}`;

    try {
      await transporter.sendMail({
        from: process.env.EMAIL_USER,
        to: user.email,
        subject: "SafeServe Hub - Reset Your Password",
        html: `
          <div
            style="
              font-family: Arial, sans-serif;
              max-width: 600px;
              margin: 0 auto;
              padding: 30px;
              color: #333;
            "
          >
            <h2 style="color:#16a34a;">
              SafeServe Hub
            </h2>

            <p>
              Hello <strong>${user.fullName}</strong>,
            </p>

            <p>
              We received a request to reset your SafeServe Hub
              account password.
            </p>

            <p>
              Click the button below to create a new password:
            </p>

            <div style="margin:30px 0;">
              <a
                href="${resetLink}"
                style="
                  display:inline-block;
                  background:#16a34a;
                  color:white;
                  text-decoration:none;
                  padding:12px 24px;
                  border-radius:8px;
                  font-weight:bold;
                "
              >
                Reset Password
              </a>
            </div>

            <p>
              This link will expire in
              <strong>15 minutes</strong>.
            </p>

            <p>
              If you did not request a password reset,
              you can safely ignore this email.
            </p>

            <hr style="margin-top:30px;" />

            <p style="font-size:12px;color:#777;">
              This is an automated email from SafeServe Hub.
            </p>
          </div>
        `,
      });
    } catch (emailError) {
      console.error(
        "PASSWORD RESET EMAIL ERROR:",
        emailError
      );

      /*
       * Remove the token if the email could not be sent.
       * This prevents a valid reset token from existing
       * without the user receiving the email.
       */
      await prisma.passwordResetToken.deleteMany({
        where: {
          token: hashedToken,
        },
      });

      return NextResponse.json(
        {
          success: false,
          message:
            "Unable to send the password reset email. Please try again later.",
        },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      message: genericMessage,
    });
  } catch (error) {
    console.error(
      "FORGOT PASSWORD ERROR:",
      error
    );

    return NextResponse.json(
      {
        success: false,
        message:
          "Something went wrong. Please try again later.",
      },
      { status: 500 }
    );
  }
}