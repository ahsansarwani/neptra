// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import "@openzeppelin/contracts/token/ERC20/extensions/ERC20Votes.sol";
import "@openzeppelin/contracts/security/Pausable.sol";
import "@openzeppelin/contracts/access/Ownable.sol";

/**
 * @title NEP
 * @dev Neptra governance token. Fixed supply of 100,000,000 NEP (18 decimals).
 *
 * Features:
 * - ERC20 + ERC20Votes (delegation, snapshots, voting power = balance at snapshot)
 * - Burnable (holders may burn their own tokens)
 * - Pausable (emergency pause, owner-only)
 * - Capped, owner-mintable supply; minting can be permanently finished
 *
 * One token = one vote. No staking, no lockups for holders; tokens stay in the
 * wallet and remain tradeable on Neptra's spot market.
 */
contract NEP is ERC20Votes, Pausable, Ownable {
    uint256 public constant TOTAL_SUPPLY_CAP = 100_000_000 * 10 ** 18;

    bool public mintingFinished;

    event MintingFinished();

    constructor() ERC20("Neptra", "NEP") ERC20Permit("Neptra") {
        _mint(msg.sender, TOTAL_SUPPLY_CAP);
    }

    /**
     * @dev Mints `amount` tokens to `to`. Owner-only. Capped at TOTAL_SUPPLY_CAP.
     * Reverts once minting has been finished.
     */
    function mint(address to, uint256 amount) public onlyOwner {
        require(!mintingFinished, "NEP: minting finished");
        require(totalSupply() + amount <= TOTAL_SUPPLY_CAP, "NEP: cap exceeded");
        _mint(to, amount);
    }

    /**
     * @dev Permanently disables minting. Owner-only. Can be called once.
     */
    function finishMinting() public onlyOwner {
        require(!mintingFinished, "NEP: minting already finished");
        mintingFinished = true;
        emit MintingFinished();
    }

    /**
     * @dev Allows holders to burn their own tokens.
     */
    function burn(uint256 amount) public virtual {
        _burn(msg.sender, amount);
    }

    /**
     * @dev Pausable overrides. Halts all transfers when paused.
     */
    function _beforeTokenTransfer(
        address from,
        address to,
        uint256 amount
    ) internal override whenNotPaused {
        super._beforeTokenTransfer(from, to, amount);
    }

    function pause() public onlyOwner whenNotPaused {
        _pause();
    }

    function unpause() public onlyOwner whenPaused {
        _unpause();
    }
}
