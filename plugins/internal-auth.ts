import type { FastifyPluginAsync } from "fastify";
import { timingSafeEqual } from "node:crypto";
import { env } from "../config.js";

const internalAuth: FastifyPluginAsync = async (app) => {
  app.addHook("onRequest", async (request, reply) => {
    const authorization = request.headers.authorization;

    if (!authorization?.startsWith("Bearer ")) {
      return reply.code(401).send({
        error: "unauthorized",
      });
    }

    const token = authorization.slice(7);

    const received = Buffer.from(token);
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
};

export default internalAuth;
