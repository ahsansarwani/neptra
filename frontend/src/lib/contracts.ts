import NEP from "@/abis/NEP.json";
import TeamVesting from "@/abis/TeamVesting.json";

export const CONTRACTS = {
  NEP: {
    address: process.env.NEXT_PUBLIC_NEP_ADDRESS || "0x",
    abi: NEP.abi,
  } as const,
  TeamVesting: {
    address: process.env.NEXT_PUBLIC_TEAM_VESTING_ADDRESS || "0x",
    abi: TeamVesting.abi,
  } as const,
};
