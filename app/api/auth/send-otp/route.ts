import { NextResponse } from "next/server";
import nodemailer from "nodemailer";
import { prisma } from "@/lib/prisma";

console.log(process.env.EMAIL_USER);
console.log(process.env.EMAIL_PASS);

const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

// Temporary OTP storage
// Development only.
const otpStore = new Map<
  string,
  {
    otp: string;
    expires: number;
  }
>();

export async function POST(req: Request) {
  try {
    const body = await req.json();

    const email =
      typeof body.email === "string"
        ? body.email.trim().toLowerCase()
        : "";

    // ==========================================
    // VALIDATE EMAIL
    // ==========================================

    if (!email) {
      return NextResponse.json(
        {
          success: false,
          message: "Email is required.",
        },
        {
          status: 400,
        }
      );
    }

    // ==========================================
    // CHECK IF EMAIL ALREADY EXISTS
    // ==========================================

    const existingUser = await prisma.user.findUnique({
      where: {
        email,
      },
      select: {
        id: true,
      },
    });

    if (existingUser) {
      return NextResponse.json(
        {
          success: false,
          message: "An account with this email already exists.",
        },
        {
          status: 409,
        }
      );
    }

    // ==========================================
    // GENERATE 6-DIGIT OTP
    // ==========================================

    const otp = Math.floor(
      100000 + Math.random() * 900000
    ).toString();

    // ==========================================
    // SAVE OTP FOR 5 MINUTES
    // ==========================================

    otpStore.set(email, {
      otp,
      expires: Date.now() + 5 * 60 * 1000,
    });

    // ==========================================
    // SEND OTP EMAIL
    // ==========================================

    await transporter.sendMail({
      from: process.env.EMAIL_USER,
      to: email,
      subject: "SafeServe Hub - Email Verification OTP",
      html: `
        <div style="font-family: Arial, sans-serif; padding:20px;">
          
          <h2 style="color:#16a34a;">
            SafeServe Hub
          </h2>

          <p>
            Your email verification code is:
          </p>

          <h1
            style="
              letter-spacing:6px;
              color:#16a34a;
            "
          >
            ${otp}
          </h1>

          <p>
            This OTP is valid for
            <strong>5 minutes</strong>.
          </p>

          <p>
            If you didn't request this,
            please ignore this email.
          </p>

        </div>
      `,
    });

    // ==========================================
    // SUCCESS
    // ==========================================

    return NextResponse.json(
      {
        success: true,
        message: "OTP sent successfully.",
      },
      {
        status: 200,
      }
    );

  } catch (error) {
    console.error(
      "SEND OTP ERROR:",
      error
    );

    return NextResponse.json(
      {
        success: false,
        message: "Failed to send OTP.",
      },
      {
        status: 500,
      }
    );
  }
}

export { otpStore };