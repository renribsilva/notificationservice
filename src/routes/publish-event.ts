import type { FastifyPluginAsync } from "fastify";
import { timingSafeEqual } from "node:crypto";
import { z } from "zod";

import { env } from "../config.js";
import { sendToUser } from "../lib/connections.js";

const eventSchema = z.object({
  userId: z.string().uuid(),
  notificationId: z.string().uuid(),
});

const publishEventRoute: FastifyPluginAsync = async (app) => {
  app.addHook("onRequest", async (request, reply) => {
    const authorization = request.headers.authorization;

    if (!authorization?.startsWith("Bearer ")) {
      return reply.code(401).send({
        error: "unauthorized",
      });
    }

    const received = Buffer.from(authorization.slice(7));
    const expected = Buffer.from(env.INTERNAL_API_KEY);

    if (
      received.length !== expected.length ||
      !timingSafeEqual(received, expected)
    ) {
      return reply.code(401).send({
        error: "unauthorized",
      });
    }
  });

  app.post("/", async (request, reply) => {
    const result = eventSchema.safeParse(request.body);

    if (!result.success) {
      return reply.code(400).send({
        error: "invalid_request",
      });
    }

    const { userId, notificationId } = result.data;

    const delivered = sendToUser(userId, {
      notificationId,
    });

    return {
      status: "ok",
      delivered,
    };
  });
};

export default publishEventRoute;
