import { ConnectButton, useCurrentAccount } from "@mysten/dapp-kit";

export default function Navbar() {
  const account = useCurrentAccount(); // ambil wallet yg tersambung (jika ada)

  return (
    <nav className="w-full bg-white/10 backdrop-blur-md shadow-md py-4 relative z-50">
      <div className="max-w-6xl mx-auto px-4 flex items-center justify-between">

        {/* LOGO */}
        <div className="text-xl font-extrabold text-white tracking-wide">
          SUI Library
        </div>

        {/* MENU */}
        <div className="hidden sm:flex gap-6 text-white font-medium">
          <a className="hover:text-blue-400 transition" href="/">Home</a>
          <a href="/my-borrowings" className="hover:text-blue-400">My Borrowings</a>
          <a className="hover:text-blue-400 transition" href="/history">History</a>
        </div>

        {/* WALLET BUTTON (DAPP KIT) */}
        <div className="flex items-center">
          <ConnectButton />
        </div>
      </div>
    </nav>
  );
}
