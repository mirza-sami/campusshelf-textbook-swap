import fs from "node:fs";
import path from "node:path";

export interface BookRecord {
  id: string;
  title: string;
  author: string;
  courseCode: string;
  department: "Computer Science" | "Software Engineering" | "Mathematics" | "Electrical Engineering";
  condition: "Like New" | "Good" | "Fair";
  status: "Available" | "Swapped";
  description: string;
  ownerName: string;
  ownerEmail: string;
  internalNote: string;
}

export interface PublicBookDTO {
  id: string;
  title: string;
  author: string;
  courseCode: string;
  department: string;
  condition: string;
  status: "Available" | "Swapped";
  description: string;
  ownerName: string;
}

export function getAllBookRecords(): BookRecord[] {
  const filePath = path.join(process.cwd(), "data", "books.json");
  return JSON.parse(fs.readFileSync(filePath, "utf8")) as BookRecord[];
}

export function getPublicBookDTOs(): PublicBookDTO[] {
  return getAllBookRecords().map(toPublicBookDTO);
}

export function getBookRecordById(id: string): BookRecord | undefined {
  return getAllBookRecords().find((book) => book.id === id);
}

export function toPublicBookDTO(book: BookRecord): PublicBookDTO {
  return {
    id: book.id,
    title: book.title,
    author: book.author,
    courseCode: book.courseCode,
    department: book.department,
    condition: book.condition,
    status: book.status,
    description: book.description,
    ownerName: book.ownerName,
  };
}
