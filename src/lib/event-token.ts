import { jwtVerify } from "jose";
import { env } from "../config.js";

const secret = new TextEncoder().encode(env.EVENT_TOKEN_SECRET);

export async function verifyEventToken(token: string): Promise<string> {
  const { payload } = await jwtVerify(token, secret, {
    algorithms: ["HS256"],
    issuer: "wikistudy",
    audience: "notificationservice",
  });

  if (!payload.sub) {
    throw new Error("Invalid event token: missing subject");
  }

  return payload.sub;
}
