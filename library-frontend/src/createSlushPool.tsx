import { useSignAndExecuteTransaction } from "@mysten/dapp-kit";
import { Transaction } from "@mysten/sui/transactions";
import { PACKAGE_ID, MODULE } from "./suiConfig";

export default function CreateSlushPool() {
  const { mutate: signAndExecute } = useSignAndExecuteTransaction();

  const createPool = () => {
    const tx = new Transaction();

    tx.moveCall({
      target: `${PACKAGE_ID}::${MODULE}::create_slush`,
      arguments: [tx.splitCoins(tx.gas, [tx.pure.u64(5_000_000)])], // 0.005 SUI untuk pool
    });

    signAndExecute(
      { transaction: tx },
      {
        onSuccess: (res) => {
          alert("Slush pool created!");
          console.log("Result:", res);
        },
      }
    );
  };

  return (
    <button
      onClick={createPool}
      className="bg-green-600 px-4 py-2 rounded text-white"
    >
      Create Slush Pool
    </button>
  );
}
