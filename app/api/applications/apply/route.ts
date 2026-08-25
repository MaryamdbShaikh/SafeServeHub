import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";
import nodemailer from "nodemailer";

// ==============================
// EMAIL CONFIGURATION
// ==============================

const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

// ==============================
// APPLY TO REQUIREMENT
// ==============================

export async function POST(req: Request) {
  try {
    const body = await req.json();

    const { expertId, requirementId } = body;

    // ==============================
    // VALIDATION
    // ==============================

    if (!expertId || !requirementId) {
      return NextResponse.json(
        {
          message: "Missing required fields.",
        },
        {
          status: 400,
        }
      );
    }

    const numericExpertId = Number(expertId);
    const numericRequirementId = Number(requirementId);

    if (
      isNaN(numericExpertId) ||
      isNaN(numericRequirementId)
    ) {
      return NextResponse.json(
        {
          message: "Invalid expert or requirement ID.",
        },
        {
          status: 400,
        }
      );
    }

    // ==============================
    // CHECK EXISTING APPLICATION
    // ==============================

    const existingApplication =
      await prisma.application.findUnique({
        where: {
          expertId_requirementId: {
            expertId: numericExpertId,
            requirementId: numericRequirementId,
          },
        },
      });

    if (existingApplication) {
      return NextResponse.json(
        {
          message:
            "You have already applied to this requirement.",
        },
        {
          status: 400,
        }
      );
    }

    // ==============================
    // GET REQUIREMENT + FBO
    // ==============================

    const requirement =
      await prisma.requirement.findUnique({
        where: {
          id: numericRequirementId,
        },
        include: {
          fbo: {
            include: {
              user: true,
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

    // ==============================
    // GET EXPERT
    // ==============================

    const expert = await prisma.expert.findUnique({
      where: {
        id: numericExpertId,
      },
      include: {
        user: true,
      },
    });

    if (!expert) {
      return NextResponse.json(
        {
          message: "Expert not found.",
        },
        {
          status: 404,
        }
      );
    }

    // ==============================
    // CREATE APPLICATION
    // ==============================

    const application =
      await prisma.application.create({
        data: {
          expertId: numericExpertId,
          requirementId: numericRequirementId,
        },
      });

    // ==============================
    // CREATE WEBSITE NOTIFICATION
    // ==============================

    await prisma.notification.create({
      data: {
        userId: requirement.fbo.userId,

        title: "New Expert Application",

        message: `${expert.user.fullName} applied to your requirement "${requirement.title}".`,

       link: `/fbo/application/${application.id}`,
      },
    });

    // ==============================
    // SEND EMAIL TO FBO
    // ==============================

    try {
      await transporter.sendMail({
        from: process.env.EMAIL_USER,

        to: requirement.fbo.user.email,

        subject: `SafeServe Hub - New Application for "${requirement.title}"`,

        html: `
          <div
            style="
              font-family: Arial, sans-serif;
              max-width: 650px;
              margin: auto;
              padding: 30px;
              background-color: #f8fafc;
            "
          >

            <div
              style="
                background-color: white;
                padding: 30px;
                border-radius: 12px;
              "
            >

              <h2 style="color: #059669;">
                SafeServe Hub
              </h2>

              <h3>
                New Expert Application
              </h3>

              <p>
                Hello
                <strong>${requirement.fbo.user.fullName}</strong>,
              </p>

              <p>
                An expert has applied to your requirement.
              </p>

              <hr style="border: none; border-top: 1px solid #e5e7eb;" />

              <h3>
                Requirement Details
              </h3>

              <p>
                <strong>Requirement:</strong>
                ${requirement.title}
              </p>

              <p>
                <strong>Category:</strong>
                ${requirement.category}
              </p>

              <p>
                <strong>Budget:</strong>
                ${
                  requirement.budget !== null
                    ? requirement.budget
                    : "Not Specified"
                }
              </p>

              <h3>
                Expert Details
              </h3>

              <p>
                <strong>Name:</strong>
                ${expert.user.fullName}
              </p>

              <p>
                <strong>Email:</strong>
                ${expert.user.email}
              </p>

              <p>
                <strong>Current Position:</strong>
                ${expert.currentPosition}
              </p>

              <p>
                <strong>Phone:</strong>
                ${expert.phoneNumber}
              </p>

              <div style="margin-top: 25px;">
                <a
                  href="http://localhost:3000/fbo/requirements/${requirement.id}"
                  style="
                    display: inline-block;
                    padding: 12px 20px;
                    background-color: #059669;
                    color: white;
                    text-decoration: none;
                    border-radius: 8px;
                    font-weight: bold;
                  "
                >
                  View Application
                </a>
              </div>

              <p style="margin-top: 30px; color: #6b7280;">
                This is an automated notification from
                SafeServe Hub.
              </p>

            </div>

          </div>
        `,
      });

      console.log(
        "Application email sent to:",
        requirement.fbo.user.email
      );
    } catch (emailError) {
      // Email failure should NOT cancel the application.
      console.error(
        "APPLICATION EMAIL ERROR:",
        emailError
      );
    }

    // ==============================
    // SUCCESS RESPONSE
    // ==============================

    return NextResponse.json(
      {
        message:
          "Application submitted successfully.",
        application,
      },
      {
        status: 201,
      }
    );
  } catch (error) {
    console.error(
      "APPLICATION ERROR:",
      error
    );

    return NextResponse.json(
      {
        message:
          error instanceof Error
            ? error.message
            : "Something went wrong.",
      },
      {
        status: 500,
      }
    );
  }
}