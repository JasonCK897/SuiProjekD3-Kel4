import BookCard from "./BookCard";
import { useBookData } from "./BookContext";
import { useCurrentAccount, useSuiClient } from "@mysten/dapp-kit";
import { useEffect, useState } from "react";
import { PACKAGE_ID, MODULE } from "./suiConfig";

export default function HomePage() {
  const { books, markUnavailable } = useBookData();
  const client = useSuiClient();
  const account = useCurrentAccount();

  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadBorrowedBooks() {
      if (!account?.address) return;

      const resp = await client.getOwnedObjects({
        owner: account.address,
        filter: { StructType: `${PACKAGE_ID}::${MODULE}::BorrowRecord` },
        options: { showContent: true },
      });

      resp.data.forEach((obj: any) => {
        const fields = obj.data.content.fields;
        const bookId = Number(fields.book_id);
        markUnavailable(bookId);  // <-- update state
      });

      setLoading(false);
    }

    loadBorrowedBooks();
  }, [account]);

  if (loading) {
    return <p className="text-center text-gray-300">Loading...</p>;
  }

  return (
    <div className="px-6 py-10 max-w-6xl mx-auto">
      <h1 className="text-4xl font-extrabold text-center mb-10 text-white">
        📚 Daftar Buku
      </h1>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-10">
        {books.map((book) => (
          <BookCard key={book.id} {...book} />
        ))}
      </div>
    </div>
  );
}
