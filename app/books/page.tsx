import BookCatalogClient from "@/components/BookCatalogClient";
import { getPublicBookDTOs } from "@/lib/books";

export default function BooksPage() {
  const books = getPublicBookDTOs();
  return (
    <div>
      <div className="mb-6">
        <p className="text-sm font-bold uppercase tracking-wide text-indigo-700">Campus Catalog</p>
        <h1 className="mt-1 text-3xl font-bold text-slate-900">Browse Textbooks &amp; Bundles</h1>
      </div>
      <BookCatalogClient books={books} />
    </div>
  );
}
