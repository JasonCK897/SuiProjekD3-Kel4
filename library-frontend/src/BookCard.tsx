import { useState } from "react";
import { useSignAndExecuteTransaction } from "@mysten/dapp-kit";
import { Transaction } from "@mysten/sui/transactions";
import { PACKAGE_ID, MODULE, CLOCK_ID } from "./suiConfig";
import { useBookData } from "./BookContext";

interface BookCardProps {
  id: number;
  title: string;
  author: string;
  image: string;
  available: boolean;
}

export default function BookCard({
  id,
  title,
  author,
  image,
  available,
}: BookCardProps) {
  const [days, setDays] = useState(7);
  const [loading, setLoading] = useState(false);

  const { borrowBook: saveBorrowToState } = useBookData();
  const { mutate: signAndExecute } = useSignAndExecuteTransaction();

  const borrowBook = () => {
    if (days < 1 || days > 14) {
      alert("Durasi harus 1 – 14 hari");
      return;
    }

    setLoading(true);

    // Durasi (hari → ms → BigInt)
    const durationMs = BigInt(days * 24 * 60 * 60 * 1000);

    const tx = new Transaction();

    tx.moveCall({
      target: `${PACKAGE_ID}::${MODULE}::borrow_book`,
      arguments: [
        tx.pure.u64(id),
        tx.pure.string(title),
        tx.pure.u64(durationMs),
        tx.object(CLOCK_ID),
      ],
    });

    signAndExecute(
      { transaction: tx },
      {
        onSuccess: () => {
          // ⬇️ Simpan ke global state (Context)
          saveBorrowToState(id, title, Date.now() + Number(durationMs));

          alert("Peminjaman berhasil!");
          setLoading(false);
        },
        onError: (err) => {
          console.error(err);
          alert("Gagal melakukan peminjaman.");
          setLoading(false);
        },
      }
    );
  };

  return (
    <div className="bg-white/10 backdrop-blur-md p-4 rounded-xl shadow-lg text-white">
      <img src={image} className="w-full h-48 object-cover rounded-lg mb-3" />

      <h3 className="font-bold text-lg">{title}</h3>
      <p className="text-sm text-gray-300">{author}</p>

      <div className="mt-3">
        <label className="text-sm">Durasi peminjaman (hari):</label>
        <input
          type="number"
          min={1}
          max={14}
          value={days}
          onChange={(e) => setDays(Number(e.target.value))}
          className="w-full p-2 mt-1 rounded bg-white/20 text-white"
        />
      </div>

      {available ? (
        <button
          onClick={borrowBook}
          disabled={loading}
          className="mt-4 w-full bg-blue-600 hover:bg-blue-700 py-2 rounded-lg"
        >
          {loading ? "Meminjam..." : "Pinjam Buku"}
        </button>
      ) : (
        <p className="text-red-400 mt-4 font-semibold">Tidak tersedia</p>
      )}
    </div>
  );
}
