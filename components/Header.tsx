import Link from "next/link";
import { BookOpen, CodeXml } from "lucide-react";

const links = [
  { href: "/", label: "Home" },
  { href: "/books", label: "Browse Books" },
  { href: "/request", label: "Request Swap" },
  { href: "/api/books", label: "Books API" },
];

export default function Header() {
  return (
    <header className="sticky top-0 z-50 border-b border-slate-200 bg-white/95 backdrop-blur">
      <div className="mx-auto flex max-w-6xl flex-col gap-3 px-4 py-3 sm:px-6 md:flex-row md:items-center md:justify-between">
        <Link href="/" className="flex items-center gap-2 text-xl font-bold text-indigo-700">
          <span className="grid size-9 place-items-center rounded-lg bg-indigo-700 text-white">
            <BookOpen className="size-5" aria-hidden="true" />
          </span>
          <span>CampusShelf</span>
        </Link>
        <nav aria-label="Primary navigation" className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm font-semibold">
          {links.map((link) =>
            link.href === "/api/books" ? (
              <a
                key={link.href}
                href={link.href}
                className="flex items-center gap-1.5 text-slate-600 transition hover:text-indigo-700"
              >
                <CodeXml className="size-4" aria-hidden="true" />
                {link.label}
              </a>
            ) : (
              <Link
                key={link.href}
                href={link.href}
                className="flex items-center gap-1.5 text-slate-600 transition hover:text-indigo-700"
              >
                {link.label}
              </Link>
            ),
          )}
        </nav>
      </div>
    </header>
  );
}
