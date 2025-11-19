import {
  useSuiClient,
  useCurrentAccount,
  useSignAndExecuteTransaction,
} from "@mysten/dapp-kit";
import { useEffect, useState } from "react";
import { Transaction } from "@mysten/sui/transactions";
import { PACKAGE_ID, MODULE, CLOCK_ID } from "./suiConfig";

export default function MyBorrowings() {
  const client = useSuiClient();
  const account = useCurrentAccount();
  const { mutate: signAndExecute } = useSignAndExecuteTransaction();

  const [records, setRecords] = useState<any[]>([]);
  const [loadingId, setLoadingId] = useState<string | null>(null);

  /** Load BorrowRecord objects owned by user */
  const loadRecords = async () => {
    if (!account?.address) return;

    const response = await client.getOwnedObjects({
      owner: account.address,
      filter: {
        StructType: `${PACKAGE_ID}::${MODULE}::BorrowRecord`,
      },
      options: {
        showContent: true,
      },
    });

    setRecords(response.data);
  };

  useEffect(() => {
    loadRecords();
  }, [account]);


  /** RETURN BOOK */
  const returnBook = async (recordId: string) => {
    setLoadingId(recordId);

    const tx = new Transaction();

    // user pays 0.02 SUI (20M MIST)
    const userCoin = tx.splitCoins(tx.gas, [20_000_000]);

    tx.moveCall({
      target: `${PACKAGE_ID}::${MODULE}::return_book`,
      arguments: [
        tx.object(recordId),
        userCoin,
        tx.object(CLOCK_ID),
      ],
    });

    signAndExecute(
      { transaction: tx },
      {
        onSuccess: () => {
          alert("Buku berhasil dikembalikan!");
          loadRecords();
          setLoadingId(null);
        },
        onError: () => {
          alert("Gagal mengembalikan buku.");
          setLoadingId(null);
        },
      }
    );
  };

  return (
    <div className="p-6 max-w-5xl mx-auto text-white">

      <h1 className="text-3xl font-extrabold mb-8 text-center">
        📘 Peminjaman Kamu
      </h1>

      {/* EMPTY STATE */}
      {records.length === 0 && (
        <p className="text-center text-gray-300 text-lg">
          Belum ada peminjaman buku.
        </p>
      )}

      {/* RECORDS GRID */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
        {records.map((r: any) => {
          const fields = r.data?.content?.fields;

          const due = Number(fields.due_time);
          const now = Date.now();
          const isLate = now > due;

          return (
            <div
              key={r.data.objectId}
              className="bg-white/10 backdrop-blur-md p-6 rounded-xl shadow-lg border border-white/10"
            >
              {/* TITLE */}
              <h2 className="text-xl font-bold">{fields.title}</h2>

              <p className="text-gray-300 text-sm mt-1">
                ID: {r.data.objectId.slice(0, 10)}...
              </p>

              {/* DUE DATE */}
              <div className="mt-4">
                <p className="font-semibold">Tenggat:</p>
                <p className="text-blue-300">
                  {new Date(due).toLocaleString()}
                </p>

                <p
                  className={`mt-2 font-bold ${
                    isLate ? "text-red-400" : "text-green-400"
                  }`}
                >
                  {isLate ? "Terlambat ❌" : "Tepat Waktu ✅"}
                </p>
              </div>

              {/* RETURN BUTTON */}
              <button
                onClick={() => returnBook(r.data.objectId)}
                disabled={loadingId === r.data.objectId}
                className="mt-5 w-full bg-green-600 hover:bg-green-700 py-2 rounded-lg font-semibold"
              >
                {loadingId === r.data.objectId
                  ? "Mengembalikan..."
                  : "Kembalikan Buku"}
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
