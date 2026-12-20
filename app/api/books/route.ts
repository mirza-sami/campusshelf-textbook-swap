import { connection } from "next/server";
import { getPublicBookDTOs } from "@/lib/books";

export async function GET() {
  await connection();
  const books = getPublicBookDTOs();
  return Response.json({
    count: books.length,
    serverConfigLoaded: Boolean(process.env.SWAP_MOD_SECRET),
    environmentLabel: process.env.CAMPUS_ENV_LABEL ?? "local-dev",
    books,
  });
}
