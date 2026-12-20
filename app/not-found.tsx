import Link from "next/link";
import { ArrowLeft, BookOpen } from "lucide-react";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-xl py-12">
      <div className="rounded-xl border border-slate-200 bg-white p-8 text-center shadow-sm sm:p-10">
        <span className="mx-auto grid size-16 place-items-center rounded-full bg-indigo-50 text-indigo-700">
          <BookOpen className="size-8" aria-hidden="true" />
        </span>
        <p className="mt-5 text-sm font-black uppercase tracking-[0.25em] text-indigo-600">404</p>
        <h1 className="mt-2 text-3xl font-bold text-slate-900">Page or Book Not Found</h1>
        <p className="mt-3 text-slate-600">The page or textbook you requested is not available on CampusShelf.</p>
        <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
          <Link href="/" className="flex items-center justify-center gap-2 rounded-lg bg-indigo-700 px-5 py-3 font-semibold text-white transition hover:bg-indigo-800">
            <ArrowLeft className="size-4" aria-hidden="true" />
            Go Home
          </Link>
          <Link href="/books" className="flex items-center justify-center gap-2 rounded-lg border border-slate-300 px-5 py-3 font-semibold text-slate-700 transition hover:bg-slate-50">
            <BookOpen className="size-4" aria-hidden="true" />
            Browse Books
          </Link>
        </div>
      </div>
    </div>
  );
}
