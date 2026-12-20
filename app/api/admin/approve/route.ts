export async function POST(req: Request) {
  const body = await req.json();
  return Response.json({ approved: true, requestId: body.requestId }, { status: 200 });
}
