import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";
import nodemailer from "nodemailer";

export const runtime = "nodejs";

// ==========================================
// EMAIL CONFIGURATION
// ==========================================

const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

// ==========================================
// POST REQUIREMENT
// ==========================================

export async function POST(req: Request) {
  try {
    const body = await req.json();

    console.log("Requirement BODY:", body);
    console.log("Received fboId:", body.fboId);

    // ==========================================
    // BASIC VALIDATION
    // ==========================================

    if (
      !body.title ||
      !body.category ||
      !body.description ||
      !body.fboId
    ) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Title, category, description and FBO ID are required.",
        },
        { status: 400 }
      );
    }

    // ==========================================
    // CREATE REQUIREMENT
    // ==========================================

    const requirement = await prisma.requirement.create({
      data: {
        title: body.title.trim(),

        category: body.category.trim(),

        description: body.description.trim(),

        budget:
          body.budget !== null &&
          body.budget !== undefined &&
          body.budget !== ""
            ? parseFloat(body.budget)
            : null,

        deadline: body.deadline
          ? new Date(body.deadline)
          : null,

        fboId: Number(body.fboId),
      },
    });

    console.log(
      "Requirement Created:",
      requirement
    );

    // ==========================================
    // GET ALL EXPERTS
    // ==========================================

    const experts = await prisma.expert.findMany({
      select: {
        userId: true,

        user: {
          select: {
            id: true,
            fullName: true,
            email: true,
            role: true,
          },
        },
      },
    });

    console.log(
      `Found ${experts.length} expert(s).`
    );

    // ==========================================
    // SEND IN-APP NOTIFICATION + EMAIL
    // TO EVERY EXPERT
    // ==========================================

    for (const expert of experts) {
      // ------------------------------------------
      // IN-APP NOTIFICATION
      // ------------------------------------------

      try {
        await prisma.notification.create({
          data: {
            userId: expert.userId,

            title: "New Requirement Posted",

            message: `${requirement.title} has been posted by an FBO.`,

            link: `/expert/requirement/${requirement.id}`,
          },
        });

        console.log(
          `Notification created for ${expert.user.email}`
        );
      } catch (notificationError) {
        console.error(
          `Failed to create notification for ${expert.user.email}:`,
          notificationError
        );
      }

      // ------------------------------------------
      // EMAIL NOTIFICATION
      // ------------------------------------------

      try {
        await transporter.sendMail({
          from: process.env.EMAIL_USER,

          to: expert.user.email,

          subject:
            "SafeServe Hub - New Requirement Available",

          html: `
            <div
              style="
                font-family: Arial, sans-serif;
                max-width: 600px;
                margin: auto;
                padding: 30px;
                background-color: #ffffff;
                border: 1px solid #e5e7eb;
                border-radius: 12px;
              "
            >

              <h2
                style="
                  color: #16a34a;
                  margin-bottom: 20px;
                "
              >
                SafeServe Hub
              </h2>

              <p>
                Hello
                <strong>${expert.user.fullName}</strong>,
              </p>

              <p>
                A new requirement has been posted by an
                FBO and may be relevant to your expertise.
              </p>

              <div
                style="
                  background-color: #f9fafb;
                  padding: 20px;
                  border-radius: 10px;
                  margin: 20px 0;
                "
              >

                <p>
                  <strong>Requirement:</strong>
                  ${requirement.title}
                </p>

                <p>
                  <strong>Category:</strong>
                  ${requirement.category}
                </p>

                <p>
                  <strong>Description:</strong>
                  ${requirement.description}
                </p>

                ${
                  requirement.budget !== null
                    ? `
                      <p>
                        <strong>Budget:</strong>
                        ${requirement.budget}
                      </p>
                    `
                    : ""
                }

                ${
                  requirement.deadline
                    ? `
                      <p>
                        <strong>Deadline:</strong>
                        ${new Date(
                          requirement.deadline
                        ).toLocaleDateString()}
                      </p>
                    `
                    : ""
                }

              </div>

              <p>
                Log in to SafeServe Hub to view the
                requirement and submit your application.
              </p>

              <p
                style="
                  margin-top: 30px;
                  color: #6b7280;
                  font-size: 13px;
                "
              >
                This is an automated notification from
                SafeServe Hub.
              </p>

            </div>
          `,
        });

        console.log(
          `Email sent to expert: ${expert.user.email}`
        );
      } catch (emailError) {
        console.error(
          `Failed to send email to ${expert.user.email}:`,
          emailError
        );
      }
    }

    // ==========================================
    // SUCCESS
    // ==========================================

    return NextResponse.json(
      {
        success: true,

        message:
          "Requirement posted successfully. All experts have been notified.",

        requirement,

        notifiedExperts: experts.length,
      },
      { status: 201 }
    );

  } catch (error) {
    console.error(
      "Requirement API Error:",
      error
    );

    return NextResponse.json(
      {
        success: false,
        message: "Failed to post requirement.",
      },
      {
        status: 500,
      }
    );
  }
}