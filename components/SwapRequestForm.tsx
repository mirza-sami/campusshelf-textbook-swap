"use client";

import { useState } from "react";
import type { FormEvent } from "react";
import { CheckCircle2, LoaderCircle, Send, TriangleAlert } from "lucide-react";
import type { PublicBookDTO } from "@/lib/books";

export default function SwapRequestForm({
  books,
  initialBookId = "",
}: {
  books: PublicBookDTO[];
  initialBookId?: string;
}) {
  const [bookId, setBookId] = useState(initialBookId);
  const [requesterName, setRequesterName] = useState("");
  const [regNo, setRegNo] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [result, setResult] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitting(true);
    setResult("");
    setError("");

    try {
      const response = await fetch("/api/requests", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ bookId, requesterName, regNo, email, message }),
      });
      const data = await response.json();
      if (!response.ok) {
        setError(typeof data.error === "string" ? data.error : "The request could not be submitted.");
      } else {
        setResult(JSON.stringify(data, null, 2));
        setRequesterName("");
        setRegNo("");
        setEmail("");
        setMessage("");
      }
    } catch {
      setError("The server could not be reached. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="grid gap-5 rounded-xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
      <label className="grid gap-1.5 text-sm font-semibold text-slate-700">
        Book Selection
        <select value={bookId} onChange={(event) => setBookId(event.target.value)} required className="rounded-lg border border-slate-300 px-3 py-2.5 text-slate-900 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100">
          <option value="">Select a book</option>
          {books.map((book) => (
            <option key={book.id} value={book.id} disabled={book.status !== "Available"}>
              {book.title} ({book.courseCode}){book.status === "Swapped" ? " - Swapped" : ""}
            </option>
          ))}
        </select>
      </label>
      <div className="grid gap-5 sm:grid-cols-2">
        <label className="grid gap-1.5 text-sm font-semibold text-slate-700">
          Student Name
          <input value={requesterName} onChange={(event) => setRequesterName(event.target.value)} required placeholder="Your full name" className="rounded-lg border border-slate-300 px-3 py-2.5 text-slate-900 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100" />
        </label>
        <label className="grid gap-1.5 text-sm font-semibold text-slate-700">
          Registration Number
          <input value={regNo} onChange={(event) => setRegNo(event.target.value)} required placeholder="SP24-BCS-071" className="rounded-lg border border-slate-300 px-3 py-2.5 text-slate-900 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100" />
        </label>
      </div>
      <label className="grid gap-1.5 text-sm font-semibold text-slate-700">
        Email
        <input type="email" value={email} onChange={(event) => setEmail(event.target.value)} required placeholder="student@comsats.edu.pk" className="rounded-lg border border-slate-300 px-3 py-2.5 text-slate-900 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100" />
      </label>
      <label className="grid gap-1.5 text-sm font-semibold text-slate-700">
        Swap / Borrow Note
        <textarea value={message} onChange={(event) => setMessage(event.target.value)} required rows={5} placeholder="Share how you would like to swap or borrow the book..." className="rounded-lg border border-slate-300 px-3 py-2.5 text-slate-900 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100" />
      </label>
      <button type="submit" disabled={submitting} className="flex items-center justify-center gap-2 rounded-lg bg-indigo-700 px-5 py-3 font-semibold text-white shadow-sm transition hover:bg-indigo-800 disabled:cursor-not-allowed disabled:opacity-60">
        {submitting ? <LoaderCircle className="size-5 animate-spin" aria-hidden="true" /> : <Send className="size-4" aria-hidden="true" />}
        {submitting ? "Submitting..." : "Submit Swap Request"}
      </button>
      {error && (
        <div className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          <TriangleAlert className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
          <p>{error}</p>
        </div>
      )}
      {result && (
        <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-4 text-emerald-900">
          <p className="flex items-center gap-2 font-semibold text-emerald-800">
            <CheckCircle2 className="size-5" aria-hidden="true" />
            Request submitted successfully
          </p>
          <pre className="mt-3 overflow-auto rounded-md bg-white/70 p-3 text-xs">{result}</pre>
        </div>
      )}
    </form>
  );
}
