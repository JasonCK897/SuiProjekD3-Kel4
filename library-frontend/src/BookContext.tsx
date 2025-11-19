import { createContext, useContext, useState } from "react";

interface Book {
  id: number;
  title: string;
  author: string;
  image: string;
  available: boolean;
  due?: number;    // opsional untuk penyimpanan UI
}

interface BookContextType {
  books: Book[];
  markUnavailable: (id: number) => void;
  markAvailable: (id: number) => void;
  borrowBook: (id: number, title: string, due: number) => void;
}

const BookContext = createContext<BookContextType | null>(null);

export function BookProvider({ children }: { children: React.ReactNode }) {
  const [books, setBooks] = useState<Book[]>([
    {
      id: 1,
      title: "Belajar React dari Nol",
      author: "Andi Pratama",
      image: "https://source.unsplash.com/400x600/?book",
      available: true,
    },
    {
      id: 2,
      title: "Pemrograman TypeScript",
      author: "Budi Hartono",
      image: "https://source.unsplash.com/400x601/?reading",
      available: true,
    },
    {
      id: 3,
      title: "Blockchain dan Web3",
      author: "Citra Dewi",
      image: "https://source.unsplash.com/400x602/?library",
      available: true,
    },
  ]);

  // tandai buku sedang dipinjam
  const markUnavailable = (id: number) => {
    setBooks((prev) =>
      prev.map((b) =>
        b.id === id ? { ...b, available: false } : b
      )
    );
  };

  // tandai buku dikembalikan
  const markAvailable = (id: number) => {
    setBooks((prev) =>
      prev.map((b) =>
        b.id === id ? { ...b, available: true, due: undefined } : b
      )
    );
  };

  // simpan data pinjam + buat tidak tersedia
  const borrowBook = (id: number, title: string, due: number) => {
    setBooks((prev) =>
      prev.map((b) =>
        b.id === id ? { ...b, available: false, due } : b
      )
    );
  };

  return (
    <BookContext.Provider
      value={{
        books,
        markUnavailable,
        markAvailable,
        borrowBook,
      }}
    >
      {children}
    </BookContext.Provider>
  );
}

export const useBookData = () => {
  const ctx = useContext(BookContext);
  if (!ctx) throw new Error("useBookData must be used inside BookProvider");
  return ctx;
};
