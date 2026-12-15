const { ethers } = require("hardhat");
const { expect } = require("chai");

const TOTAL_SUPPLY = ethers.parseUnits("100000000", 18);

describe("NEP", function () {
  let nep, owner, addr1;

  beforeEach(async function () {
    [owner, addr1] = await ethers.getSigners();
    const NEP = await ethers.getContractFactory("NEP");
    nep = await NEP.deploy();
    await nep.waitForDeployment();
  });

  it("has correct name, symbol, decimals", async function () {
    expect(await nep.name()).to.equal("Neptra");
    expect(await nep.symbol()).to.equal("NEP");
    expect(await nep.decimals()).to.equal(18);
  });

  it("mints full fixed supply to deployer", async function () {
    expect(await nep.totalSupply()).to.equal(TOTAL_SUPPLY);
    expect(await nep.balanceOf(owner.address)).to.equal(TOTAL_SUPPLY);
  });

  it("transfers tokens", async function () {
    await nep.transfer(addr1.address, ethers.parseUnits("1000", 18));
    expect(await nep.balanceOf(addr1.address)).to.equal(ethers.parseUnits("1000", 18));
    expect(await nep.balanceOf(owner.address)).to.equal(
      TOTAL_SUPPLY - ethers.parseUnits("1000", 18)
    );
  });

  it("burns tokens", async function () {
    await nep.transfer(addr1.address, ethers.parseUnits("1000", 18));
    await nep.connect(addr1).burn(ethers.parseUnits("500", 18));
    expect(await nep.balanceOf(addr1.address)).to.equal(ethers.parseUnits("500", 18));
    expect(await nep.totalSupply()).to.equal(TOTAL_SUPPLY - ethers.parseUnits("500", 18));
  });

  it("mint is owner-only and respects cap", async function () {
    // Non-owner cannot mint
    await expect(nep.connect(addr1).mint(addr1.address, 1)).to.be.revertedWith(
      "Ownable: caller is not the owner"
    );
    // Burning frees cap room; owner can then mint back up to the cap
    await nep.burn(ethers.parseUnits("100", 18));
    await nep.mint(addr1.address, ethers.parseUnits("100", 18));
    expect(await nep.totalSupply()).to.equal(TOTAL_SUPPLY);
    // Minting 1 more exceeds the cap
    await expect(nep.mint(addr1.address, 1)).to.be.revertedWith("NEP: cap exceeded");
  });

  it("finishMinting disables minting permanently", async function () {
    await nep.finishMinting();
    await expect(nep.mint(addr1.address, 1)).to.be.revertedWith("NEP: minting finished");
    await expect(nep.finishMinting()).to.be.revertedWith("NEP: minting already finished");
  });

  it("respects supply cap on mint", async function () {
    await expect(nep.mint(addr1.address, TOTAL_SUPPLY)).to.be.revertedWith("NEP: cap exceeded");
  });

  it("pause/unpause is owner-only", async function () {
    await expect(nep.connect(addr1).pause()).to.be.revertedWith(
      "Ownable: caller is not the owner"
    );
    await nep.pause();
    expect(await nep.paused()).to.equal(true);
    await expect(nep.transfer(addr1.address, 1)).to.be.revertedWith("Pausable: paused");
    await nep.unpause();
    expect(await nep.paused()).to.equal(false);
  });

  it("supports voting power and delegation (ERC20Votes)", async function () {
    // Voting power is not tracked until the holder delegates to themselves.
    expect(await nep.getVotes(owner.address)).to.equal(0);
    await nep.connect(owner).delegate(owner.address);
    expect(await nep.getVotes(owner.address)).to.equal(TOTAL_SUPPLY);
    await nep.transfer(addr1.address, ethers.parseUnits("1000", 18));
    await nep.connect(addr1).delegate(addr1.address);
    expect(await nep.getVotes(addr1.address)).to.equal(ethers.parseUnits("1000", 18));
  });
});
