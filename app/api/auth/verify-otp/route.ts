import { NextResponse } from "next/server";
import { otpStore } from "../send-otp/route";

export async function POST(req: Request) {
  try {
    const { email, otp } = await req.json();

    if (!email || !otp) {
      return NextResponse.json(
        {
          message: "Email and OTP are required.",
        },
        {
          status: 400,
        }
      );
    }

    const storedOtp = otpStore.get(email);

    if (!storedOtp) {
      return NextResponse.json(
        {
          message: "OTP not found. Please request a new OTP.",
        },
        {
          status: 400,
        }
      );
    }

    if (Date.now() > storedOtp.expires) {
      otpStore.delete(email);

      return NextResponse.json(
        {
          message: "OTP has expired.",
        },
        {
          status: 400,
        }
      );
    }

    if (storedOtp.otp !== otp) {
      return NextResponse.json(
        {
          message: "Invalid OTP.",
        },
        {
          status: 400,
        }
      );
    }

    otpStore.delete(email);

    return NextResponse.json({
      message: "Email verified successfully.",
    });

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