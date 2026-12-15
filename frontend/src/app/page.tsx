"use client";

import { ConnectButton } from "@/components/ConnectButton";
import { NepCard } from "@/components/NepCard";
import { VestingCard } from "@/components/VestingCard";

export default function Home() {
  return (
    <div className="min-h-screen bg-slate-950 text-slate-200">
      <nav className="border-b border-slate-800 bg-slate-900/80 backdrop-blur sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16 items-center">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded bg-gradient-to-br from-emerald-500 to-cyan-500 flex items-center justify-center">
                <span className="text-[10px] font-bold text-white">N</span>
              </div>
              <span className="font-bold text-xl tracking-tight">Neptra</span>
            </div>
            <ConnectButton />
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-white mb-2">NEP Governance Interface</h1>
          <p className="text-slate-400">
            Spot trading, owned by the people who use it. Govern the Neptra
            exchange with NEP — one token, one vote.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <NepCard />
          <VestingCard />
        </div>

        <div className="mt-12 border-t border-slate-800 pt-8">
          <h2 className="text-lg font-semibold text-white mb-4">About NEP</h2>
          <ul className="space-y-3 text-slate-400 max-w-2xl">
            <li className="flex items-start gap-3">
              <span className="text-emerald-500">●</span>
              <span>
                Fixed supply of <strong>100,000,000 NEP</strong>. No inflation,
                no new minting after launch.
              </span>
            </li>
            <li className="flex items-start gap-3">
              <span className="text-emerald-500">●</span>
              <span>
                <strong>One token = one vote.</strong> No staking, no lockups —
                NEP stays in your wallet.
              </span>
            </li>
            <li className="flex items-start gap-3">
              <span className="text-emerald-500">●</span>
              <span>
                Team allocation of <strong>18%</strong> vested linearly over
                4 years.
              </span>
            </li>
            <li className="flex items-start gap-3">
              <span className="text-emerald-500">●</span>
              <span>
                Deployed on <strong>Base Sepolia</strong> for testing.
              </span>
            </li>
          </ul>
        </div>
      </main>
    </div>
  );
}
