import { Suspense } from "react";
import { Repeat2 } from "lucide-react";
import SwapRequestForm from "@/components/SwapRequestForm";
import { getPublicBookDTOs } from "@/lib/books";

async function RequestForm({ searchParams }: { searchParams: Promise<{ bookId?: string }> }) {
  const params = await searchParams;
  const initialBookId = params.bookId ?? "";
  return <SwapRequestForm key={initialBookId} books={getPublicBookDTOs()} initialBookId={initialBookId} />;
}

export default function RequestPage({ searchParams }: { searchParams: Promise<{ bookId?: string }> }) {
  return (
    <div className="mx-auto max-w-3xl">
      <div className="mb-6">
        <p className="flex items-center gap-2 text-sm font-bold uppercase tracking-wide text-indigo-700">
          <Repeat2 className="size-4" aria-hidden="true" />
          Swap Request
        </p>
        <h1 className="mt-2 text-3xl font-bold text-slate-900">Submit a Study Material Request</h1>
        <p className="mt-2 text-slate-600">Tell the CampusShelf community which book you need and how the exchange should work.</p>
      </div>
      <Suspense fallback={<p className="rounded-xl border border-slate-200 p-6">Loading request form...</p>}>
        <RequestForm searchParams={searchParams} />
      </Suspense>
    </div>
  );
}
