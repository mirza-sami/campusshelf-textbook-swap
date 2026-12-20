"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { Bookmark, Search, SlidersHorizontal, X } from "lucide-react";
import type { PublicBookDTO } from "@/lib/books";

export default function BookCatalogClient({ books }: { books: PublicBookDTO[] }) {
  const [search, setSearch] = useState("");
  const [department, setDepartment] = useState("All");
  const [availability, setAvailability] = useState("All");
  const [shortlist, setShortlist] = useState<string[]>([]);

  const departments = useMemo(
    () => ["All", ...Array.from(new Set(books.map((book) => book.department)))],
    [books],
  );

  const filteredBooks = useMemo(() => {
    const query = search.trim().toLowerCase();
    return books.filter((book) => {
      const matchesSearch =
        !query ||
        book.title.toLowerCase().includes(query) ||
        book.author.toLowerCase().includes(query) ||
        book.courseCode.toLowerCase().includes(query);
      const matchesDepartment = department === "All" || book.department === department;
      const matchesAvailability = availability === "All" || book.status === availability;
      return matchesSearch && matchesDepartment && matchesAvailability;
    });
  }, [books, search, department, availability]);

  function toggleShortlist(id: string) {
    setShortlist((current) =>
      current.includes(id) ? current.filter((item) => item !== id) : [...current, id],
    );
  }

  return (
    <div>
      <div className="mb-6 rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="mb-3 flex items-center gap-2 text-sm font-bold text-slate-700">
          <SlidersHorizontal className="size-4 text-indigo-700" aria-hidden="true" />
          Search and Filters
        </div>
        <div className="grid gap-3 md:grid-cols-[minmax(0,1fr)_220px_180px_auto] md:items-end">
          <label className="text-sm font-semibold text-slate-700">
            Search
            <div className="relative mt-1">
              <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400" aria-hidden="true" />
              <input
                type="search"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Title, author, or course code"
                className="w-full rounded-lg border border-slate-300 bg-white py-2.5 pl-9 pr-3 text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
              />
            </div>
          </label>
          <label className="text-sm font-semibold text-slate-700">
            Department
            <select
              value={department}
              onChange={(event) => setDepartment(event.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-slate-900 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
            >
              {departments.map((item) => (
                <option key={item}>{item}</option>
              ))}
            </select>
          </label>
          <label className="text-sm font-semibold text-slate-700">
            Availability
            <select
              value={availability}
              onChange={(event) => setAvailability(event.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-slate-900 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
            >
              <option>All</option>
              <option>Available</option>
              <option>Swapped</option>
            </select>
          </label>
          <div className="flex h-[43px] items-center justify-between gap-2 rounded-lg bg-indigo-50 px-3 text-sm font-bold text-indigo-800">
            <span>Shortlisted ({shortlist.length})</span>
            {shortlist.length > 0 && (
              <button type="button" onClick={() => setShortlist([])} className="flex items-center gap-1 text-xs text-indigo-700 hover:text-indigo-900" aria-label="Clear shortlist">
                <X className="size-3.5" aria-hidden="true" />
                Clear
              </button>
            )}
          </div>
        </div>
      </div>

      <p className="mb-4 text-sm text-slate-600">
        Showing <span className="font-semibold text-slate-900">{filteredBooks.length}</span> of{" "}
        <span className="font-semibold text-slate-900">{books.length}</span> listings
      </p>

      {filteredBooks.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 bg-white p-10 text-center">
          <Search className="mx-auto size-8 text-slate-300" aria-hidden="true" />
          <h2 className="mt-3 font-bold text-slate-800">No books match your filters</h2>
          <p className="mt-1 text-sm text-slate-500">Try a different search, department, or availability option.</p>
        </div>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {filteredBooks.map((book) => {
            const isShortlisted = shortlist.includes(book.id);
            return (
              <article key={book.id} className="flex flex-col rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
                <div className="mb-3 flex items-center justify-between gap-2">
                  <span className="rounded-full bg-indigo-50 px-2.5 py-1 text-xs font-bold text-indigo-700">{book.courseCode}</span>
                  <span className={book.status === "Available" ? "rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-bold text-emerald-700" : "rounded-full bg-slate-100 px-2.5 py-1 text-xs font-bold text-slate-600"}>
                    {book.status}
                  </span>
                </div>
                <h2 className="text-lg font-bold text-slate-900">{book.title}</h2>
                <p className="mt-1 text-sm text-slate-600">{book.author}</p>
                <dl className="mt-4 grid gap-2 border-t border-slate-100 pt-4 text-sm">
                  <div className="flex justify-between gap-3"><dt className="text-slate-500">Department</dt><dd className="text-right font-semibold text-slate-700">{book.department}</dd></div>
                  <div className="flex justify-between gap-3"><dt className="text-slate-500">Condition</dt><dd className="font-semibold text-slate-700">{book.condition}</dd></div>
                  <div className="flex justify-between gap-3"><dt className="text-slate-500">Listed by</dt><dd className="font-semibold text-slate-700">{book.ownerName}</dd></div>
                </dl>
                <div className="mt-auto flex flex-wrap gap-2 pt-5">
                  <Link href={`/books/${book.id}`} className="flex items-center gap-1 rounded-lg border border-indigo-200 px-3 py-2 text-sm font-semibold text-indigo-700 hover:bg-indigo-50">
                    View Details
                  </Link>
                  <button
                    type="button"
                    aria-pressed={isShortlisted}
                    onClick={() => toggleShortlist(book.id)}
                    className={isShortlisted
                      ? "flex items-center gap-1.5 rounded-lg bg-indigo-700 px-3 py-2 text-sm font-semibold text-white"
                      : "flex items-center gap-1.5 rounded-lg bg-slate-100 px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-200"}
                  >
                    <Bookmark className="size-4" fill={isShortlisted ? "currentColor" : "none"} aria-hidden="true" />
                    {isShortlisted ? "Shortlisted" : "Shortlist"}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
