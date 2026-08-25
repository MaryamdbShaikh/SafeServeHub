import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import nodemailer from "nodemailer";
import { rateLimit } from "@/lib/rateLimit";
import { setSessionCookie } from "@/lib/auth";

const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

export async function POST(req: Request) {
  try {
    // ==========================================
    // RATE LIMIT LOGIN ATTEMPTS
    // ==========================================

    const forwardedFor = req.headers.get("x-forwarded-for");

    const ip =
      forwardedFor?.split(",")[0]?.trim() ||
      req.headers.get("x-real-ip") ||
      "unknown";

    const rateLimitResult = rateLimit(
      `login:${ip}`,
      5,
      15 * 60 * 1000
    );

    if (!rateLimitResult.success) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Too many login attempts. Please try again later.",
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

    // ==========================================
    // READ REQUEST
    // ==========================================

    const body = await req.json();

    const email = body.email?.trim().toLowerCase();
    const password = body.password;

    // ==========================================
    // VALIDATION
    // ==========================================

    if (!email || !password) {
      return NextResponse.json(
        {
          message: "Email and password are required.",
        },
        {
          status: 400,
        }
      );
    }

    // ==========================================
    // FIND USER
    // ==========================================

    const user = await prisma.user.findUnique({
      where: {
        email,
      },
      include: {
        fbo: true,
        expert: true,
      },
    });

    if (!user) {
      return NextResponse.json(
        {
          message: "Invalid email or password.",
        },
        {
          status: 401,
        }
      );
    }

    // ==========================================
    // CHECK PASSWORD
    // ==========================================

    const passwordMatch = await bcrypt.compare(
      password,
      user.password
    );

    if (!passwordMatch) {
      return NextResponse.json(
        {
          message: "Invalid email or password.",
        },
        {
          status: 401,
        }
      );
    }

    // ==========================================
    // CHECK ROLE
    // ==========================================

    if (
      user.role !== "FBO" &&
      user.role !== "EXPERT"
    ) {
      return NextResponse.json(
        {
          message:
            "Invalid account role. Please contact the administrator.",
        },
        {
          status: 403,
        }
      );
    }

    // ==========================================
    // ROLE-SPECIFIC USER DATA
    // ==========================================

    let loggedInUser;

    // ------------------------------------------
    // FBO
    // ------------------------------------------

    if (user.role === "FBO") {
      loggedInUser = {
        id: user.id,
        fullName: user.fullName,
        email: user.email,
        role: "FBO",
        fboId: user.fbo?.id ?? null,
      };
    }

    // ------------------------------------------
    // EXPERT
    // ------------------------------------------

    else if (user.role === "EXPERT") {
      loggedInUser = {
        id: user.id,
        fullName: user.fullName,
        email: user.email,
        role: "EXPERT",
        expertId: user.expert?.id ?? null,
      };
    }

    // ==========================================
    // CREATE SECURE SESSION
    // ==========================================

    await setSessionCookie(
      user.id,
      user.role
    );

    // ==========================================
    // LOGIN EMAIL
    // ==========================================

    try {
      await transporter.sendMail({
        from: process.env.EMAIL_USER,
        to: user.email,
        subject: "SafeServe Hub - Login Alert",
        html: `
          <div style="font-family: Arial, sans-serif; padding:20px;">
            <h2 style="color:#16a34a;">
              SafeServe Hub
            </h2>

            <p>
              Hello <strong>${user.fullName}</strong>,
            </p>

            <p>
              Your account has been
              <strong>successfully logged in</strong>.
            </p>

            <table
              style="
                border-collapse: collapse;
                margin-top:15px;
              "
            >
              <tr>
                <td style="padding:6px 10px;">
                  <strong>Email:</strong>
                </td>

                <td style="padding:6px 10px;">
                  ${user.email}
                </td>
              </tr>

              <tr>
                <td style="padding:6px 10px;">
                  <strong>Account Type:</strong>
                </td>

                <td style="padding:6px 10px;">
                  ${user.role}
                </td>
              </tr>

              <tr>
                <td style="padding:6px 10px;">
                  <strong>Login Time:</strong>
                </td>

                <td style="padding:6px 10px;">
                  ${new Date().toLocaleString()}
                </td>
              </tr>
            </table>

            <p style="margin-top:20px;">
              If this login was you, no further action is needed.
            </p>

            <p style="color:red;">
              If you did NOT log in, please change your password immediately.
            </p>

            <hr />

            <p style="font-size:12px;color:#777;">
              This is an automated email from SafeServe Hub.
            </p>
          </div>
        `,
      });
    } catch (emailError) {
      console.error(
        "Login email failed:",
        emailError
      );
    }

    // ==========================================
    // FINAL RESPONSE
    // ==========================================

    return NextResponse.json({
      message: "Login successful.",
      user: loggedInUser,
    });

  } catch (error) {
    console.error(
      "LOGIN ERROR:",
      error
    );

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