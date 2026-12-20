import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, CheckCircle2, Repeat2, UserRound } from "lucide-react";
import { getAllBookRecords, getBookRecordById, toPublicBookDTO } from "@/lib/books";

export function generateStaticParams() {
  return getAllBookRecords().map((book) => ({ id: book.id }));
}

export default async function BookDetailPage({ params }: PageProps<"/books/[id]">) {
  const { id } = await params;
  const record = getBookRecordById(id);
  if (!record) notFound();
  const book = toPublicBookDTO(record);

  return (
    <div className="mx-auto max-w-4xl">
      <Link href="/books" className="mb-5 flex items-center gap-2 text-sm font-semibold text-slate-600 transition hover:text-indigo-700">
        <ArrowLeft className="size-4" aria-hidden="true" />
        Back to Catalogue
      </Link>
      <article className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <span className="rounded-full bg-indigo-50 px-3 py-1 text-sm font-bold text-indigo-700">{book.courseCode}</span>
          <span className={book.status === "Available"
            ? "flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-sm font-bold text-emerald-700"
            : "flex items-center gap-1.5 rounded-full bg-slate-100 px-3 py-1 text-sm font-bold text-slate-600"}>
            {book.status === "Available" ? <CheckCircle2 className="size-4" aria-hidden="true" /> : <Repeat2 className="size-4" aria-hidden="true" />}
            {book.status}
          </span>
        </div>
        <h1 className="mt-5 text-3xl font-bold text-slate-900 sm:text-4xl">{book.title}</h1>
        <p className="mt-2 text-lg text-slate-600">{book.author}</p>
        <dl className="mt-8 grid gap-4 rounded-xl border border-slate-200 bg-slate-50 p-5 sm:grid-cols-2">
          <div><dt className="text-xs font-bold uppercase tracking-wide text-slate-500">Department</dt><dd className="mt-1 font-semibold text-slate-800">{book.department}</dd></div>
          <div><dt className="text-xs font-bold uppercase tracking-wide text-slate-500">Condition</dt><dd className="mt-1 font-semibold text-slate-800">{book.condition}</dd></div>
          <div><dt className="text-xs font-bold uppercase tracking-wide text-slate-500">Listed By</dt><dd className="mt-1 flex items-center gap-1.5 font-semibold text-slate-800"><UserRound className="size-4 text-indigo-600" aria-hidden="true" />{book.ownerName}</dd></div>
          <div><dt className="text-xs font-bold uppercase tracking-wide text-slate-500">Course</dt><dd className="mt-1 font-semibold text-slate-800">{book.courseCode}</dd></div>
        </dl>
        <div className="mt-6">
          <h2 className="font-bold text-slate-900">Description</h2>
          <p className="mt-2 leading-7 text-slate-700">{book.description}</p>
        </div>
        <div className="mt-8">
          {book.status === "Available" ? (
            <Link href={`/request?bookId=${encodeURIComponent(book.id)}`} className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-indigo-700 px-5 py-3 font-semibold text-white shadow-sm transition hover:bg-indigo-800 sm:w-auto">
              Request This Book
              <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
          ) : (
            <button type="button" disabled className="inline-flex w-full cursor-not-allowed items-center justify-center rounded-lg bg-slate-200 px-5 py-3 font-semibold text-slate-500 sm:w-auto">
              Already Swapped
            </button>
          )}
        </div>
      </article>
    </div>
  );
}
