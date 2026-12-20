import { addSwapRequest, getSwapRequests } from "@/lib/requestsStore";

export function GET() {
  return Response.json(getSwapRequests());
}

export async function POST(req: Request) {
  const body = await req.json();
  const saved = addSwapRequest(body);
  return Response.json(saved, { status: 201 });
}
