export interface SwapRequestRecord {
  id: string;
  bookId: string;
  requesterName: string;
  regNo: string;
  email: string;
  message: string;
  createdAt: string;
}

const requests: SwapRequestRecord[] = [];

export function addSwapRequest(input: Omit<SwapRequestRecord, "id" | "createdAt">): SwapRequestRecord {
  const request: SwapRequestRecord = {
    ...input,
    id: `REQ-${Date.now()}-${requests.length + 1}`,
    createdAt: new Date().toISOString(),
  };
  requests.push(request);
  return request;
}

export function getSwapRequests(): SwapRequestRecord[] {
  return [...requests];
}
