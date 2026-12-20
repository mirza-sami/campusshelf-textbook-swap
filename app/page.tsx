import { Suspense } from "react";
import Link from "next/link";
import { connection } from "next/server";
import {
  ArrowRight,
  BookOpen,
  Building2,
  CheckCircle2,
  Layers,
  Repeat2,
  ShieldAlert,
  ShieldCheck,
} from "lucide-react";
import { getPublicBookDTOs } from "@/lib/books";

const FEATURED_IDS = ["os-concepts", "clrs-algorithms", "web-tech-bundle"];

async function ServerConfigBadge() {
  await connection();
  const isConfigured = Boolean(process.env.SWAP_MOD_SECRET);

  return isConfigured ? (
    <span className="inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-3.5 py-1.5 text-xs font-semibold text-emerald-800">
      <ShieldCheck className="size-4 text-emerald-600" aria-hidden="true" />
      Server Config: Active
    </span>
  ) : (
    <span className="inline-flex items-center gap-2 rounded-full border border-amber-200 bg-amber-50 px-3.5 py-1.5 text-xs font-semibold text-amber-800">
      <ShieldAlert className="size-4 text-amber-600" aria-hidden="true" />
      Server Config: Missing
    </span>
  );
}

export default function HomePage() {
  const books = getPublicBookDTOs();
  const totalListings = books.length;
  const availableBooks = books.filter((book) => book.status === "Available").length;
  const departmentCount = new Set(books.map((book) => book.department)).size;

  const pickedFeatured = FEATURED_IDS.map((id) => books.find((book) => book.id === id)).filter(
    (book): book is NonNullable<typeof book> => Boolean(book),
  );
  const featuredBooks = pickedFeatured.length === 3 ? pickedFeatured : books.slice(0, 3);

  const stats = [
    {
      label: "Total Listings",
      value: totalListings,
      helper: "Verified textbooks & study bundles",
      icon: Layers,
    },
    {
      label: "Available Now",
      value: availableBooks,
      helper: "Ready to borrow or swap on campus",
      icon: CheckCircle2,
    },
    {
      label: "Departments",
      value: departmentCount,
      helper: "Across COMSATS academic programs",
      icon: Building2,
    },
  ];

  return (
    <div className="space-y-12">
      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="grid gap-8 bg-gradient-to-br from-indigo-50/80 via-white to-slate-50 px-6 py-10 sm:px-10 sm:py-14 lg:grid-cols-[minmax(0,1fr)_280px] lg:items-center">
          <div>
            <div className="flex flex-wrap items-center gap-3">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-100 px-3 py-1 text-xs font-bold uppercase tracking-wide text-indigo-800">
                <BookOpen className="size-3.5" aria-hidden="true" />
                COMSATS Campus Exchange
              </span>
              <Suspense
                fallback={
                  <span className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-slate-100 px-3.5 py-1.5 text-xs font-semibold text-slate-600">
                    Server Config: Checking...
                  </span>
                }
              >
                <ServerConfigBadge />
              </Suspense>
            </div>

            <h1 className="mt-5 max-w-2xl text-4xl font-bold tracking-tight text-slate-900 sm:text-5xl">
              Pass forward textbooks. Cut semester costs.
            </h1>
            <p className="mt-4 max-w-2xl text-base leading-7 text-slate-600 sm:text-lg">
              CampusShelf helps COMSATS University Islamabad students browse, shortlist, and request
              peer-to-peer swaps for core CS, Software Engineering, and Mathematics textbooks plus
              curated lab note bundles.
            </p>

            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                href="/books"
                className="inline-flex items-center justify-center gap-2 rounded-lg bg-indigo-700 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-800"
              >
                Browse Books
                <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
              <Link
                href="/request"
                className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
              >
                <Repeat2 className="size-4" aria-hidden="true" />
                Request a Swap
              </Link>
            </div>
          </div>

          <div className="rounded-xl border border-indigo-100 bg-indigo-700 p-6 text-white shadow-sm">
            <p className="text-xs font-bold uppercase tracking-wider text-indigo-200">
              How It Works
            </p>
            <ol className="mt-4 space-y-4 text-sm">
              <li className="flex gap-3">
                <span className="grid size-6 shrink-0 place-items-center rounded-full bg-white/15 text-xs font-bold">
                  1
                </span>
                <span className="text-indigo-50">
                  Filter listings by course code, department, or availability.
                </span>
              </li>
              <li className="flex gap-3">
                <span className="grid size-6 shrink-0 place-items-center rounded-full bg-white/15 text-xs font-bold">
                  2
                </span>
                <span className="text-indigo-50">
                  Inspect edition condition and submit a swap request online.
                </span>
              </li>
              <li className="flex gap-3">
                <span className="grid size-6 shrink-0 place-items-center rounded-full bg-white/15 text-xs font-bold">
                  3
                </span>
                <span className="text-indigo-50">
                  Coordinate a safe on-campus handoff without exposing owner emails publicly.
                </span>
              </li>
            </ol>
          </div>
        </div>
      </section>

      <section aria-label="Catalogue summary statistics" className="grid gap-4 sm:grid-cols-3">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <div
              key={stat.label}
              className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm"
            >
              <div className="flex items-center justify-between gap-3">
                <p className="text-sm font-semibold text-slate-600">{stat.label}</p>
                <span className="grid size-9 place-items-center rounded-lg bg-indigo-50 text-indigo-700">
                  <Icon className="size-5" aria-hidden="true" />
                </span>
              </div>
              <p className="mt-3 text-3xl font-bold tracking-tight text-slate-900">{stat.value}</p>
              <p className="mt-1 text-xs text-slate-500">{stat.helper}</p>
            </div>
          );
        })}
      </section>

      <section aria-labelledby="featured-heading">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-sm font-bold uppercase tracking-wide text-indigo-700">
              Featured Listings
            </p>
            <h2 id="featured-heading" className="mt-1 text-2xl font-bold text-slate-900">
              Popular This Semester
            </h2>
          </div>
          <Link
            href="/books"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-indigo-700 transition hover:text-indigo-900"
          >
            View all {totalListings} books
            <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
        </div>

        <div className="grid gap-5 md:grid-cols-3">
          {featuredBooks.map((book) => (
            <article
              key={book.id}
              className="flex flex-col rounded-xl border border-slate-200 bg-white p-6 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="rounded-full bg-indigo-50 px-2.5 py-1 text-xs font-bold text-indigo-700">
                  {book.courseCode}
                </span>
                <span
                  className={
                    book.status === "Available"
                      ? "rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-bold text-emerald-700"
                      : "rounded-full bg-slate-100 px-2.5 py-1 text-xs font-bold text-slate-600"
                  }
                >
                  {book.status}
                </span>
              </div>

              <h3 className="mt-4 text-lg font-bold text-slate-900">{book.title}</h3>
              <p className="mt-1 text-sm text-slate-600">{book.author}</p>
              <p className="mt-3 line-clamp-3 text-sm leading-6 text-slate-600">
                {book.description}
              </p>

              <div className="mt-auto flex items-center justify-between gap-3 border-t border-slate-100 pt-4 text-xs text-slate-500">
                <span>
                  {book.department} · {book.condition}
                </span>
                <Link
                  href={`/books/${book.id}`}
                  className="inline-flex shrink-0 items-center gap-1 font-semibold text-indigo-700 transition hover:text-indigo-900"
                >
                  Details
                  <ArrowRight className="size-3.5" aria-hidden="true" />
                </Link>
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
