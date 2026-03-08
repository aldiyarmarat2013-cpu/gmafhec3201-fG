import { z } from "zod";
import { insertSearchHistorySchema, searchHistory } from "./schema";

export const errorSchemas = {
  badRequest: z.object({ error: z.string() }),
  serverError: z.object({ error: z.string() })
};

export const api = {
  history: {
    list: {
      method: "GET" as const,
      path: "/api/history" as const,
      responses: {
        200: z.array(z.custom<typeof searchHistory.$inferSelect>()),
      }
    }
  },
  lookup: {
    phone: {
      method: "POST" as const,
      path: "/api/lookup/phone" as const,
      input: z.object({ value: z.string() }),
      responses: {
        200: z.any(),
        400: errorSchemas.badRequest,
        500: errorSchemas.serverError
      }
    },
    ip: {
      method: "POST" as const,
      path: "/api/lookup/ip" as const,
      input: z.object({ value: z.string() }),
      responses: {
        200: z.any(),
        400: errorSchemas.badRequest,
        500: errorSchemas.serverError
      }
    },
    reverseIp: {
      method: "POST" as const,
      path: "/api/lookup/reverse-ip" as const,
      input: z.object({ value: z.string() }),
      responses: {
        200: z.any(),
        400: errorSchemas.badRequest,
        500: errorSchemas.serverError
      }
    },
    nick: {
      method: "POST" as const,
      path: "/api/lookup/nick" as const,
      input: z.object({ value: z.string() }),
      responses: {
        200: z.any(),
        400: errorSchemas.badRequest,
        500: errorSchemas.serverError
      }
    },
    email: {
      method: "POST" as const,
      path: "/api/lookup/email" as const,
      input: z.object({ value: z.string() }),
      responses: {
        200: z.any(),
        400: errorSchemas.badRequest,
        500: errorSchemas.serverError
      }
    },
    proxyDetection: {
      method: "POST" as const,
      path: "/api/lookup/proxy-detection" as const,
      input: z.object({ value: z.string() }),
      responses: {
        200: z.any(),
        400: errorSchemas.badRequest,
        500: errorSchemas.serverError
      }
    },
    universal: {
      method: "POST" as const,
      path: "/api/lookup/universal" as const,
      input: z.object({ value: z.string() }),
      responses: {
        200: z.any(),
        400: errorSchemas.badRequest,
        500: errorSchemas.serverError
      }
    },
    sherlock: {
      method: "POST" as const,
      path: "/api/lookup/sherlock" as const,
      input: z.object({ value: z.string() }),
      responses: {
        200: z.any(),
        400: errorSchemas.badRequest,
        500: errorSchemas.serverError
      }
    },
  },
  chat: {
    exposerAI: {
      method: "POST" as const,
      path: "/api/chat" as const,
      input: z.object({
        messages: z.array(z.object({ role: z.enum(["user", "assistant", "system"]), content: z.string() })),
        system: z.string().optional(),
      }),
      responses: {
        200: z.object({ reply: z.string() }),
        400: errorSchemas.badRequest,
        500: errorSchemas.serverError
      }
    }
  }
};

export function buildUrl(path: string, params?: Record<string, string | number>): string {
  let url = path;
  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (url.includes(`:${key}`)) {
        url = url.replace(`:${key}`, String(value));
      }
    });
  }
  return url;
}
