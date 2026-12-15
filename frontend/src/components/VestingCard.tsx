"use client";

import React from "react";
import { useAccount, useReadContract, useWriteContract, useWaitForTransactionReceipt } from "wagmi";
import { formatEther } from "viem";
import { Button } from "@/components/ui/button";
import { CONTRACTS } from "@/lib/contracts";

export function VestingCard() {
  const { address } = useAccount();

  const { data: claimable } = useReadContract({
    address: CONTRACTS.TeamVesting.address as `0x${string}`,
    abi: CONTRACTS.TeamVesting.abi,
    functionName: "claimable",
  });

  const { data: vested } = useReadContract({
    address: CONTRACTS.TeamVesting.address as `0x${string}`,
    abi: CONTRACTS.TeamVesting.abi,
    functionName: "vested",
  });

  const { data: totalAmount } = useReadContract({
    address: CONTRACTS.TeamVesting.address as `0x${string}`,
    abi: CONTRACTS.TeamVesting.abi,
    functionName: "totalAmount",
  });

  const { data: revoked } = useReadContract({
    address: CONTRACTS.TeamVesting.address as `0x${string}`,
    abi: CONTRACTS.TeamVesting.abi,
    functionName: "revoked",
  });

  const {
    data: claimData,
    writeContract: claimWrite,
    isPending: claimPending,
  } = useWriteContract();

  const { isLoading: claimWaiting } = useWaitForTransactionReceipt({
    hash: claimData,
  });

  const {
    data: revokeData,
    writeContract: revokeWrite,
    isPending: revokePending,
  } = useWriteContract();

  const { isLoading: revokeWaiting } = useWaitForTransactionReceipt({
    hash: revokeData,
  });

  const claimableStr = claimable ? formatEther(claimable as bigint) : "0";
  const vestedStr = vested ? formatEther(vested as bigint) : "0";
  const totalStr = totalAmount ? formatEther(totalAmount as bigint) : "0";

  return (
    <div className="bg-slate-900 border border-slate-700 rounded-xl p-6">
      <div className="flex justify-between items-start mb-6">
        <div>
          <h2 className="text-xl font-semibold text-white">Team Vesting</h2>
          <p className="text-sm text-slate-400">18% allocation vested over 4 years</p>
        </div>
        <div className="text-right">
          <div className="text-2xl font-mono text-white">{claimableStr} NEP</div>
          <div className="text-xs text-slate-500">Claimable</div>
        </div>
      </div>

      <div className="space-y-4">
        <div className="bg-slate-800/50 border border-slate-700 rounded-lg p-4">
          <div className="flex justify-between text-sm mb-2">
            <span className="text-slate-300">Total Allocation</span>
            <span className="font-mono text-slate-100">{totalStr} NEP</span>
          </div>
          <div className="flex justify-between text-sm mb-2">
            <span className="text-slate-300">Vested</span>
            <span className="font-mono text-slate-100">{vestedStr} NEP</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-slate-300">Revoked</span>
          <span className={`font-mono ${revoked === true ? "text-red-400" : "text-slate-100"}`}>
            {revoked === true ? "Yes" : "No"}
          </span>
          </div>
        </div>

        <div className="bg-slate-800/50 border border-slate-700 rounded-lg p-4">
          <h3 className="text-sm font-semibold text-slate-300 mb-4">
            Claim Vested Tokens
          </h3>
          <p className="text-xs text-slate-500 mb-4">
            Only the beneficiary can claim. Claims {claimableStr} NEP.
          </p>
          <Button
            onClick={() =>
              claimWrite?.({
                address: CONTRACTS.TeamVesting.address as `0x${string}`,
                abi: CONTRACTS.TeamVesting.abi,
                functionName: "claim",
              })
            }
            disabled={
              claimPending ||
              !address ||
              !claimable ||
              BigInt(claimable as bigint) === 0n ||
              revoked === true
            }
            className="w-full"
          >
            {claimPending ? "Claiming…" : "Claim"}
          </Button>
          {claimWaiting && (
            <p className="text-xs text-slate-400 mt-2">
              Confirming transaction…
            </p>
          )}
        </div>

        {revoked !== true && (
          <div className="bg-slate-800/50 border border-slate-700 rounded-lg p-4">
            <h3 className="text-sm font-semibold text-slate-300 mb-4">
              Revoke Unvested (Owner Only)
            </h3>
            <p className="text-xs text-slate-500 mb-4">
              Returns all unvested tokens to the owner. Irreversible.
            </p>
            <Button
              onClick={() =>
                revokeWrite?.({
                  address: CONTRACTS.TeamVesting.address as `0x${string}`,
                  abi: CONTRACTS.TeamVesting.abi,
                  functionName: "revoke",
                })
              }
              disabled={revokePending}
              variant="destructive"
              className="w-full"
            >
              {revokePending ? "Revoking…" : "Revoke Unvested"}
            </Button>
            {revokeWaiting && (
              <p className="text-xs text-slate-400 mt-2">
                Confirming transaction…
              </p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
