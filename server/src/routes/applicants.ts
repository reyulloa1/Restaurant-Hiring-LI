import { Router } from "express";
import multer from "multer";
import { z } from "zod";
import { applicantEmailSchema, applicantUpdateSchema } from "@restaurant-hiring-li/shared";
import { createApplicant, getApplicantById, listApplicants, markApplicantEmailSent, updateApplicant } from "../db/applicants";
import { sendSuccess } from "../lib/api-response";
import { requireAdminAuth } from "../middleware/auth";
import { sendApplicantEmail } from "../services/email";
import { normalizeApplicantFilters, normalizeApplicantInput } from "../utils/applicant-transformers";

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 8 * 1024 * 1024
  },
  fileFilter: (_req, file, callback) => {
    const allowedTypes = [
      "application/pdf",
      "application/msword",
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
    ];

    if (!allowedTypes.includes(file.mimetype)) {
      return callback(new Error("Resume must be a PDF or Word document."));
    }

    return callback(null, true);
  }
});

const routeIdSchema = z.object({
  id: z.string().uuid()
});

export const applicantsRouter = Router();

applicantsRouter.post("/", upload.single("resume"), async (req, res, next) => {
  try {
    const applicant = normalizeApplicantInput(req.body as Record<string, unknown>);
    const created = await createApplicant(applicant, req.file);
    return sendSuccess(res, created, 201);
  } catch (error) {
    return next(error);
  }
});

applicantsRouter.get("/", requireAdminAuth, async (req, res, next) => {
  try {
    const filters = normalizeApplicantFilters(req.query as Record<string, unknown>);
    const applicants = await listApplicants(filters);
    return sendSuccess(res, applicants);
  } catch (error) {
    return next(error);
  }
});

applicantsRouter.get("/:id", requireAdminAuth, async (req, res, next) => {
  try {
    const params = routeIdSchema.parse(req.params);
    const applicant = await getApplicantById(params.id);
    return sendSuccess(res, applicant);
  } catch (error) {
    return next(error);
  }
});

applicantsRouter.patch("/:id", requireAdminAuth, async (req, res, next) => {
  try {
    const params = routeIdSchema.parse(req.params);
    const updates = applicantUpdateSchema.parse({
      ...req.body,
      recompute_score:
        req.body.recompute_score === true ||
        req.body.recompute_score === "true"
          ? true
          : req.body.recompute_score === false || req.body.recompute_score === "false"
            ? false
            : undefined
    });
    const applicant = await updateApplicant(params.id, updates);
    return sendSuccess(res, applicant);
  } catch (error) {
    return next(error);
  }
});

applicantsRouter.post("/:id/send-email", requireAdminAuth, async (req, res, next) => {
  try {
    const params = routeIdSchema.parse(req.params);
    const payload = applicantEmailSchema.parse(req.body);
    const applicant = await getApplicantById(params.id);
    const result = await sendApplicantEmail({
      templateId: payload.templateId,
      applicant,
      variables: payload.variables
    });
    await markApplicantEmailSent(applicant.id, payload.templateId);
    const refreshed = await getApplicantById(params.id);
    return sendSuccess(res, { email: result, applicant: refreshed });
  } catch (error) {
    return next(error);
  }
});
