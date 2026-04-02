import { Router } from "express";
import { z } from "zod";
import { sendSuccess } from "../lib/api-response";
import { supabaseAnon } from "../lib/supabase";

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8)
});

export const adminRouter = Router();

adminRouter.post("/login", async (req, res, next) => {
  try {
    const credentials = loginSchema.parse(req.body);
    const { data, error } = await supabaseAnon.auth.signInWithPassword(credentials);

    if (error) {
      throw new Error(`Login failed: ${error.message}`);
    }

    return sendSuccess(
      res,
      {
        user: data.user,
        session: data.session
      },
      200
    );
  } catch (error) {
    return next(error);
  }
});

