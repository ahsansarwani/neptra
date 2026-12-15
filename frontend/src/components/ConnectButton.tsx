"use client";

import { useAccount, useConnect, useDisconnect } from "wagmi";
import { Button } from "@/components/ui/button";

export function ConnectButton() {
  const { address, isConnected, isConnecting } = useAccount();
  const { connectAsync, connectors, isPending } = useConnect();
  const { disconnectAsync } = useDisconnect();

  if (isConnected) {
    return (
      <div className="flex items-center gap-2 px-4 py-2 bg-slate-800 rounded-lg border border-slate-700">
        <span className="text-xs text-slate-300">Connected</span>
        <span className="text-xs font-mono text-slate-400 truncate max-w-[140px]">
          {address}
        </span>
        <Button
          size="sm"
          variant="destructive"
          onClick={() => disconnectAsync()}
          disabled={isPending}
        >
          Disconnect
        </Button>
      </div>
    );
  }

  return (
    <Button onClick={() => connectAsync({ connector: connectors[0] })} disabled={isPending}>
      {isConnecting ? "Connecting…" : "Connect Wallet"}
    </Button>
  );
}
