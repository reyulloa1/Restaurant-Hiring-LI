import type { NextFunction, Request, Response } from "express";
import { ZodError } from "zod";
import { sendError } from "../lib/api-response";

export function errorHandler(error: unknown, _req: Request, res: Response, _next: NextFunction) {
  if (error instanceof ZodError) {
    return sendError(res, 400, "Validation failed.", error.flatten());
  }

  if (error instanceof Error) {
    return sendError(res, 500, error.message);
  }

  return sendError(res, 500, "Unexpected server error.");
}

