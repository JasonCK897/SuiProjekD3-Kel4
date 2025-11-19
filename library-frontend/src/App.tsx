import { useEffect, useState } from "react";
import "./App.css";
import { SuiClient } from "@mysten/sui/client";

import Navbar from "./Navbar";
import HomePage from "./HomePage";
import MyBorrowings from "./MyBorrowing";

import { Routes, Route } from "react-router-dom";
import { useCurrentAccount } from "@mysten/dapp-kit";

// Client testnet
const client = new SuiClient({
  url: "https://fullnode.testnet.sui.io",
});

export default function App() {
  const account = useCurrentAccount();
  const walletAddress = account?.address || null;

  const [balance, setBalance] = useState<number | null>(null);

  // Load user SUI balance
  useEffect(() => {
    if (!walletAddress) return;

    async function loadBalance() {
      try {
        const result = await client.getBalance({
          owner: walletAddress as string,
        });

        setBalance(Number(result.totalBalance));
      } catch (err) {
        console.error("Error loading balance:", err);
      }
    }

    loadBalance();
  }, [walletAddress]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#0a0f24] via-[#0f1b40] to-[#12245a] text-white">
      
      {/* NAVBAR */}
      <Navbar />

      {/* ROUTING */}
      <div className="p-6">
        <Routes>
          <Route path="/" element={<HomePage />} /> 
          <Route path="/my-borrowings" element={<MyBorrowings />} />
        </Routes>
      </div>

      {/* STATUS WALLET */}
      <div className="flex justify-center px-4 mt-10 mb-20">
        <div className="bg-gray-800/80 backdrop-blur-md p-6 rounded-xl shadow-lg max-w-md w-full text-center">

          <h2 className="text-2xl font-bold mb-4">Status Wallet</h2>

          {walletAddress ? (
            <>
              <p className="text-sm text-gray-300">
                <span className="font-semibold text-blue-300">Address:</span><br />
                {walletAddress}
              </p>

              <p className="mt-4 text-lg">
                <span className="font-semibold text-blue-300">SUI Balance:</span>{" "}
                {balance ?? "Loading..."}
              </p>
            </>
          ) : (
            <p className="text-gray-300">Silakan connect wallet untuk melihat balance.</p>
          )}

        </div>
      </div>

    </div>
  );
}
