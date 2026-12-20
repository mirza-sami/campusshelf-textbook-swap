import { z } from "zod";
import { getAllBookRecords } from "@/lib/books";
import { checkRateLimit, getClientIp } from "@/lib/rateLimit";
import { addSwapRequest, getSwapRequests } from "@/lib/requestsStore";

function createSwapRequestSchema(validBookIds: Set<string>) {
  return z
    .object({
      bookId: z
        .string()
        .trim()
        .min(1, "Book selection is required.")
        .refine((id) => validBookIds.has(id), {
          error: "Selected book does not exist in the catalogue.",
        }),
      requesterName: z
        .string()
        .trim()
        .min(2, "Student name must be at least 2 characters.")
        .max(80, "Student name must be at most 80 characters."),
      regNo: z
        .string()
        .trim()
        .regex(
          /^(FA|SP)\d{2}-[A-Z]{2,4}-\d{3}$/i,
          "Registration number must match COMSATS format (e.g., SP24-BCS-071).",
        )
        .transform((value) => value.toUpperCase()),
      email: z
        .string()
        .trim()
        .max(120, "Email address must be at most 120 characters.")
        .pipe(z.email("Please provide a valid email address.")),
      message: z
        .string()
        .trim()
        .min(5, "Note must be at least 5 characters.")
        .max(300, "Note must be at most 300 characters."),
    })
    .strict();
}

export function GET() {
  return Response.json(getSwapRequests());
}

export async function POST(req: Request) {
  const rateLimit = checkRateLimit(getClientIp(req), 5, 60_000);
  if (!rateLimit.allowed) {
    return Response.json(
      { error: "Too many swap requests. Please try again later." },
      {
        status: 429,
        headers: {
          "Retry-After": String(rateLimit.retryAfterSeconds),
          "X-RateLimit-Limit": String(rateLimit.limit),
          "X-RateLimit-Remaining": "0",
        },
      },
    );
  }

  let rawBody: unknown;
  try {
    rawBody = await req.json();
  } catch {
    return Response.json({ error: "Invalid JSON request body." }, { status: 400 });
  }

  const validBookIds = new Set(getAllBookRecords().map((book) => book.id));
  const parsed = createSwapRequestSchema(validBookIds).safeParse(rawBody);

  if (!parsed.success) {
    const flattened = z.flattenError(parsed.error);
    return Response.json(
      {
        error: "Validation failed. Please check your input fields.",
        fieldErrors: flattened.fieldErrors,
        formErrors: flattened.formErrors,
      },
      { status: 400 },
    );
  }

  const saved = addSwapRequest(parsed.data);
  return Response.json(saved, {
    status: 201,
    headers: {
      "X-RateLimit-Limit": String(rateLimit.limit),
      "X-RateLimit-Remaining": String(rateLimit.remaining),
    },
  });
}
