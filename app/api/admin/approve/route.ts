import crypto from "node:crypto";
import { z } from "zod";

const approveSchema = z
  .object({
    requestId: z
      .string()
      .trim()
      .min(1, "requestId is required.")
      .max(100, "requestId must be at most 100 characters."),
  })
  .strict();

function isValidModeratorToken(provided: string, expected: string): boolean {
  const providedDigest = crypto.createHash("sha256").update(provided, "utf8").digest();
  const expectedDigest = crypto.createHash("sha256").update(expected, "utf8").digest();
  return crypto.timingSafeEqual(providedDigest, expectedDigest);
}

export async function POST(req: Request) {
  const expectedSecret = process.env.SWAP_MOD_SECRET;
  if (!expectedSecret) {
    return Response.json(
      { error: "Server authorization is not configured." },
      { status: 500 },
    );
  }

  const providedToken = req.headers.get("x-mod-token");
  if (!providedToken) {
    return Response.json(
      { error: "Unauthorized: missing moderator credentials" },
      { status: 401 },
    );
  }

  if (!isValidModeratorToken(providedToken, expectedSecret)) {
    return Response.json(
      { error: "Forbidden: invalid moderator credentials" },
      { status: 403 },
    );
  }

  let rawBody: unknown;
  try {
    rawBody = await req.json();
  } catch {
    return Response.json({ error: "Invalid JSON request body." }, { status: 400 });
  }

  const parsed = approveSchema.safeParse(rawBody);
  if (!parsed.success) {
    const flattened = z.flattenError(parsed.error);
    return Response.json(
      {
        error: "Validation failed. Please provide a valid requestId.",
        fieldErrors: flattened.fieldErrors,
        formErrors: flattened.formErrors,
      },
      { status: 400 },
    );
  }

  return Response.json(
    { approved: true, requestId: parsed.data.requestId },
    { status: 200 },
  );
}
