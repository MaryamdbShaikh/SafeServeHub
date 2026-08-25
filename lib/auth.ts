import crypto from "crypto";
import { cookies } from "next/headers";

const SESSION_COOKIE = "safeserve_session";

const SESSION_DURATION = 7 * 24 * 60 * 60 * 1000; // 7 days

type SessionPayload = {
  userId: number;
  role: "FBO" | "EXPERT";
  expiresAt: number;
};

function getSessionSecret() {
  const secret = process.env.SESSION_SECRET;

  if (!secret) {
    throw new Error(
      "SESSION_SECRET is not configured."
    );
  }

  return secret;
}

function createSignature(payload: string) {
  return crypto
    .createHmac(
      "sha256",
      getSessionSecret()
    )
    .update(payload)
    .digest("hex");
}

export function createSessionToken(
  userId: number,
  role: "FBO" | "EXPERT"
) {
  const expiresAt =
    Date.now() + SESSION_DURATION;

  const payload: SessionPayload = {
    userId,
    role,
    expiresAt,
  };

  const encodedPayload = Buffer.from(
    JSON.stringify(payload)
  ).toString("base64url");

  const signature =
    createSignature(encodedPayload);

  return `${encodedPayload}.${signature}`;
}

export function verifySessionToken(
  token: string
): SessionPayload | null {
  try {
    const [encodedPayload, signature] =
      token.split(".");

    if (!encodedPayload || !signature) {
      return null;
    }

    const expectedSignature =
      createSignature(encodedPayload);

    const signatureBuffer =
      Buffer.from(signature);

    const expectedBuffer =
      Buffer.from(expectedSignature);

    if (
      signatureBuffer.length !==
      expectedBuffer.length
    ) {
      return null;
    }

    if (
      !crypto.timingSafeEqual(
        signatureBuffer,
        expectedBuffer
      )
    ) {
      return null;
    }

    const payload = JSON.parse(
      Buffer.from(
        encodedPayload,
        "base64url"
      ).toString("utf8")
    ) as SessionPayload;

    if (
      !payload.userId ||
      !payload.role ||
      !payload.expiresAt
    ) {
      return null;
    }

    if (Date.now() >= payload.expiresAt) {
      return null;
    }

    if (
      payload.role !== "FBO" &&
      payload.role !== "EXPERT"
    ) {
      return null;
    }

    return payload;
  } catch {
    return null;
  }
}

export async function setSessionCookie(
  userId: number,
  role: "FBO" | "EXPERT"
) {
  const token = createSessionToken(
    userId,
    role
  );

  const cookieStore = await cookies();

  cookieStore.set({
    name: SESSION_COOKIE,
    value: token,
    httpOnly: true,
    secure:
      process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 7 * 24 * 60 * 60,
  });
}

export async function getSession() {
  const cookieStore = await cookies();

  const token =
    cookieStore.get(
      SESSION_COOKIE
    )?.value;

  if (!token) {
    return null;
  }

  return verifySessionToken(token);
}

export async function clearSession() {
  const cookieStore = await cookies();

  cookieStore.set({
    name: SESSION_COOKIE,
    value: "",
    httpOnly: true,
    secure:
      process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 0,
  });
}