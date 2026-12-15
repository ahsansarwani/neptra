const { ethers } = require("hardhat");
const { expect } = require("chai");

const TEAM_AMOUNT = ethers.parseUnits("18000000", 18); // 18% of 100M
const DURATION = 4 * 365 * 24 * 60 * 60; // 4 years in seconds
// Tolerance for block-timestamp drift between reading and mining (~1e17 wei/sec)
const TOL = TEAM_AMOUNT * 10n / BigInt(DURATION);

function approxEq(a, b, tol) {
  return a >= b - tol && a <= b + tol;
}

async function increase(secs) {
  await ethers.provider.send("evm_increaseTime", [secs]);
  await ethers.provider.send("evm_mine", []);
}

describe("TeamVesting", function () {
  let nep, vesting, owner, beneficiary, addr1;
  let start;

  beforeEach(async function () {
    [owner, beneficiary, addr1] = await ethers.getSigners();
    const NEP = await ethers.getContractFactory("NEP");
    nep = await NEP.deploy();
    await nep.waitForDeployment();

    // Anchor start to the current block timestamp (+5 min) so vesting math is
    // deterministic against hardhat's block.timestamp rather than Date.now().
    const latest = await ethers.provider.getBlock("latest");
    start = latest.timestamp + 300;
    const TeamVesting = await ethers.getContractFactory("TeamVesting");
    vesting = await TeamVesting.deploy(
      nep,
      beneficiary.address,
      start,
      DURATION,
      0,
      TEAM_AMOUNT
    );
    await vesting.waitForDeployment();

    await nep.transfer(await vesting.getAddress(), TEAM_AMOUNT);
  });

  it("initial claimable is 0 (start is in the future)", async function () {
    expect(await vesting.claimable()).to.equal(0);
    expect(await vesting.vested()).to.equal(0);
  });

  it("vested amount grows linearly over time", async function () {
    // Advance to exactly start + 1 year -> elapsed == 1 year
    await increase(300 + 365 * 24 * 60 * 60);
    expect(approxEq(await vesting.vested(), TEAM_AMOUNT / 4n, TOL)).to.equal(
      true
    );
    // Advance to exactly start + 4 years -> fully vested
    await increase(3 * 365 * 24 * 60 * 60);
    expect(await vesting.vested()).to.equal(TEAM_AMOUNT);
  });

  it("only beneficiary can claim", async function () {
    await increase(300 + 365 * 24 * 60 * 60);
    await expect(vesting.connect(addr1).claim()).to.be.revertedWith(
      "TeamVesting: only beneficiary"
    );
  });

  it("claim transfers vested tokens to beneficiary", async function () {
    await increase(300 + 365 * 24 * 60 * 60);
    const before = await nep.balanceOf(beneficiary.address);
    await vesting.connect(beneficiary).claim();
    const after = await nep.balanceOf(beneficiary.address);
    expect(approxEq(after - before, TEAM_AMOUNT / 4n, TOL)).to.equal(true);
    expect(await vesting.claimable()).to.equal(0);
  });

  it("claiming twice only pays newly vested amount", async function () {
    await increase(300 + 365 * 24 * 60 * 60);
    await vesting.connect(beneficiary).claim();
    expect(await vesting.claimable()).to.equal(0);
    await increase(365 * 24 * 60 * 60);
    expect(approxEq(await vesting.claimable(), TEAM_AMOUNT / 4n, TOL)).to.equal(
      true
    );
    await vesting.connect(beneficiary).claim();
    expect(await vesting.claimable()).to.equal(0);
  });

  it("revoke returns unvested tokens to owner", async function () {
    await increase(300 + 365 * 24 * 60 * 60); // 25% vested
    const beforeOwner = await nep.balanceOf(owner.address);
    await vesting.connect(owner).revoke();
    const afterOwner = await nep.balanceOf(owner.address);
    expect(
      approxEq(afterOwner - beforeOwner, (TEAM_AMOUNT * 3n) / 4n, TOL)
    ).to.equal(true);
    expect(await vesting.claimable()).to.equal(0);
  });

  it("cannot revoke after fully vested", async function () {
    await increase(300 + 4 * 365 * 24 * 60 * 60);
    await expect(vesting.connect(owner).revoke()).to.be.revertedWith(
      "TeamVesting: nothing to revoke"
    );
  });
});
