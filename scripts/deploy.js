const { ethers, hre } = require("hardhat");

const TOTAL_SUPPLY = ethers.parseUnits("100000000", 18); // 100,000,000 NEP
const TEAM_PERCENT = 18; // 18% of supply vested over 4 years
const VESTING_DURATION = 4 * 365 * 24 * 60 * 60; // 4 years in seconds
const VESTING_CLIFF = 0; // seconds (no cliff; set to 1 year if desired)

async function main() {
  const [deployer] = await ethers.getSigners();
  console.log("Deploying with account:", deployer.address);
  console.log(
    "Account balance:",
    ethers.formatEther(await ethers.provider.getBalance(deployer.address))
  );

  // 1. Deploy NEP (constructor mints full 100M to deployer)
  const NEP = await ethers.getContractFactory("NEP");
  const nep = await NEP.deploy();
  await nep.waitForDeployment();
  const nepAddress = await nep.getAddress();
  console.log("NEP deployed to:", nepAddress);

  // Sanity: deployer holds full supply
  const deployerBalance = await nep.balanceOf(deployer.address);
  console.log("Deployer NEP balance:", ethers.formatUnits(deployerBalance, 18));

  // 2. Deploy TeamVesting funded with 18% of supply
  const teamAmount = (TOTAL_SUPPLY * BigInt(TEAM_PERCENT)) / BigInt(100);
  console.log("Team vesting amount:", ethers.formatUnits(teamAmount, 18), "NEP");

  const TeamVesting = await ethers.getContractFactory("TeamVesting");
  const vesting = await TeamVesting.deploy(
    nep,
    deployer.address, // beneficiary (update to team multisig before mainnet)
    Math.floor(Date.now() / 1000), // start = now
    VESTING_DURATION,
    VESTING_CLIFF,
    teamAmount
  );
  await vesting.waitForDeployment();
  const vestingAddress = await vesting.getAddress();
  console.log("TeamVesting deployed to:", vestingAddress);

  // 3. Transfer team allocation from deployer to vesting contract
  const tx = await nep.transfer(vestingAddress, teamAmount);
  await tx.wait();
  console.log("Transferred team allocation to vesting contract");

  // 4. Finish minting so supply is fixed (no more NEP can ever be minted)
  await (await nep.finishMinting()).wait();
  console.log("Minting finished — supply fixed at 100,000,000 NEP");

  // 5. Optional: verify on block explorer
  if (process.env.VERIFY === "true") {
    console.log("Waiting for block confirmations before verification...");
    await new Promise((r) => setTimeout(r, 30000));
    try {
      await hre.run("verify:verify", {
        address: nepAddress,
        constructorArguments: [],
      });
      await hre.run("verify:verify", {
        address: vestingAddress,
        constructorArguments: [
          nep,
          deployer.address,
          Math.floor(Date.now() / 1000),
          VESTING_DURATION,
          VESTING_CLIFF,
          teamAmount,
        ],
      });
      console.log("Contracts verified");
    } catch (e) {
      console.log("Verification skipped/failed:", e.message);
    }
  }

  console.log("\n--- Deployment summary ---");
  console.log("Network:", hre.network.name);
  console.log("NEP:", nepAddress);
  console.log("TeamVesting:", vestingAddress);
  console.log(
    "Team amount:",
    ethers.formatUnits(teamAmount, 18),
    "NEP (18%, vested over 4 years)"
  );
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
