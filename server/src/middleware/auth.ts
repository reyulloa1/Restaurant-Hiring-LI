import type { NextFunction, Request, Response } from "express";
import { sendError } from "../lib/api-response";
import { supabaseAdmin } from "../lib/supabase";

export async function requireAdminAuth(req: Request, res: Response, next: NextFunction) {
  const authHeader = req.headers.authorization;
  const token = authHeader?.startsWith("Bearer ") ? authHeader.slice(7) : null;

  if (!token) {
    return sendError(res, 401, "Missing bearer token.");
  }

  const { data, error } = await supabaseAdmin.auth.getUser(token);

  if (error || !data.user) {
    return sendError(res, 401, "Invalid or expired session.");
  }

  req.user = {
    id: data.user.id,
    email: data.user.email ?? null
  };

  return next();
}

