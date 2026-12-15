"use client";

import React from "react";
import { useAccount, useReadContract, useWriteContract, useWaitForTransactionReceipt } from "wagmi";
import { parseEther, formatEther } from "viem";
import { Button } from "@/components/ui/button";
import { CONTRACTS } from "@/lib/contracts";
import { Input } from "@/components/ui/input";

export function NepCard() {
  const { address } = useAccount();

  const { data: balance, isLoading: balanceLoading } = useReadContract({
    address: CONTRACTS.NEP.address as `0x${string}`,
    abi: CONTRACTS.NEP.abi,
    functionName: "balanceOf",
    args: address ? [address] : undefined,
  });

  const { data: totalSupply } = useReadContract({
    address: CONTRACTS.NEP.address as `0x${string}`,
    abi: CONTRACTS.NEP.abi,
    functionName: "totalSupply",
  });

  const { data: paused } = useReadContract({
    address: CONTRACTS.NEP.address as `0x${string}`,
    abi: CONTRACTS.NEP.abi,
    functionName: "paused",
  });

  const [transferAmount, setTransferAmount] = React.useState("");
  const [transferTo, setTransferTo] = React.useState("");
  const [burnAmount, setBurnAmount] = React.useState("");

  const {
    data: transferData,
    writeContract: transferWrite,
    isPending: transferPending,
  } = useWriteContract();

  const { isLoading: transferWaiting } = useWaitForTransactionReceipt({
    hash: transferData,
  });

  const {
    data: burnData,
    writeContract: burnWrite,
    isPending: burnPending,
  } = useWriteContract();

  const { isLoading: burnWaiting } = useWaitForTransactionReceipt({
    hash: burnData,
  });

  const handleTransfer = () => {
    if (!transferTo || !transferAmount) return;
    transferWrite?.({
      address: CONTRACTS.NEP.address as `0x${string}`,
      abi: CONTRACTS.NEP.abi,
      functionName: "transfer",
      args: [transferTo as `0x${string}`, parseEther(transferAmount)],
    });
  };

  const handleBurn = () => {
    if (!burnAmount) return;
    burnWrite?.({
      address: CONTRACTS.NEP.address as `0x${string}`,
      abi: CONTRACTS.NEP.abi,
      functionName: "burn",
      args: [parseEther(burnAmount)],
    });
  };

  const bal = balance ? formatEther(balance as bigint) : "0";
  const supply = totalSupply ? formatEther(totalSupply as bigint) : "0";

  return (
    <div className="bg-slate-900 border border-slate-700 rounded-xl p-6">
      <div className="flex justify-between items-start mb-6">
        <div>
          <h2 className="text-xl font-semibold text-white">NEP Token</h2>
          <p className="text-sm text-slate-400">Neptra Governance Token</p>
        </div>
        <div className="text-right">
          <div className="text-2xl font-mono text-white">{bal} NEP</div>
          <div className="text-xs text-slate-500">Total: {supply} NEP</div>
        </div>
      </div>

      {paused === true && (
        <div className="rounded-md bg-amber-500/10 border border-amber-500/20 p-4 mb-6">
          <p className="text-sm text-amber-300">Token transfers are currently paused.</p>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-slate-800/50 border border-slate-700 rounded-lg p-4">
          <h3 className="text-sm font-semibold text-slate-300 mb-4">Transfer NEP</h3>
          <Input
            label="To address"
            placeholder="0x..."
            value={transferTo}
            onChange={(e) => setTransferTo(e.target.value)}
          />
          <Input
            label="Amount (NEP)"
            type="number"
            value={transferAmount}
            onChange={(e) => setTransferAmount(e.target.value)}
          />
          <Button
            onClick={handleTransfer}
            disabled={
              transferPending ||
              !address ||
              !transferTo ||
              !transferAmount
            }
            className="w-full"
          >
            {transferPending ? "Sending…" : "Send"}
          </Button>
          {transferWaiting && (
            <p className="text-xs text-slate-400 mt-2">
              Confirming transaction…
            </p>
          )}
        </div>

        <div className="bg-slate-800/50 border border-slate-700 rounded-lg p-4">
          <h3 className="text-sm font-semibold text-slate-300 mb-4">Burn NEP</h3>
          <Input
            label="Amount (NEP)"
            type="number"
            value={burnAmount}
            onChange={(e) => setBurnAmount(e.target.value)}
          />
          <Button
            onClick={handleBurn}
            disabled={burnPending || !address || !burnAmount}
            variant="destructive"
            className="w-full"
          >
            {burnPending ? "Burning…" : "Burn"}
          </Button>
          {burnWaiting && (
            <p className="text-xs text-slate-400 mt-2">
              Confirming transaction…
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
