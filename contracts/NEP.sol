// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import "@openzeppelin/contracts/token/ERC20/extensions/ERC20Votes.sol";
import "@openzeppelin/contracts/security/Pausable.sol";
import "@openzeppelin/contracts/security/ReentrancyGuard.sol";
import "@openzeppelin/contracts/access/Ownable2Step.sol";

/**
 * @title NEP
 * @dev Neptra governance token. Fixed supply of 100,000,000 NEP (18 decimals).
 *
 * Features:
 * - ERC20 + ERC20Votes (delegation, snapshots, voting power = balance at snapshot)
 * - Burnable (holders may burn their own tokens; reduces total supply)
 * - Pausable (emergency pause on transfers, owner-only)
 * - Capped, owner-mintable supply; minting can be permanently finished
 * - ReentrancyGuard on state-changing functions
 * - Two-step ownership transfer (Ownable2Step) to prevent accidental lockout
 *
 * One token = one vote. No staking, no lockups for holders; tokens stay in the
 * wallet and remain tradeable on Neptra's spot market.
 *
 * Security notes:
 * - Owner can mint up to the cap until finishMinting() is called.
 * - Owner can pause/unpause all transfers at any time.
 * - finishMinting() is irreversible — no more NEP can ever be created after this.
 * - Ownership transfer requires the new owner to call acceptOwnership().
 *   Use a multisig as owner for production deployments.
 */
contract NEP is ERC20Votes, Pausable, ReentrancyGuard, Ownable2Step {
    uint256 public constant TOTAL_SUPPLY_CAP = 100_000_000 * 10 ** 18;

    bool public mintingFinished;

    event MintingFinished();
    event TokensMinted(address indexed to, uint256 amount);
    event TokensBurned(address indexed from, uint256 amount);

    constructor() ERC20("Neptra", "NEP") ERC20Permit("Neptra") Ownable2Step() {
        _mint(msg.sender, TOTAL_SUPPLY_CAP);
    }

    /**
     * @dev Mints `amount` tokens to `to`. Owner-only. Capped at TOTAL_SUPPLY_CAP.
     * Reverts once minting has been finished or when paused.
     */
    function mint(address to, uint256 amount) public onlyOwner nonReentrant whenNotPaused {
        require(to != address(0), "NEP: zero address");
        require(!mintingFinished, "NEP: minting finished");
        require(totalSupply() + amount <= TOTAL_SUPPLY_CAP, "NEP: cap exceeded");
        _mint(to, amount);
        emit TokensMinted(to, amount);
    }

    /**
     * @dev Permanently disables minting. Owner-only. Can be called once.
     * Irreversible — no more NEP can ever be created after this.
     */
    function finishMinting() public onlyOwner nonReentrant {
        require(!mintingFinished, "NEP: minting already finished");
        mintingFinished = true;
        emit MintingFinished();
    }

    /**
     * @dev Allows holders to burn their own tokens. Reduces total supply.
     */
    function burn(uint256 amount) public virtual nonReentrant {
        require(amount > 0, "NEP: zero amount");
        _burn(msg.sender, amount);
        emit TokensBurned(msg.sender, amount);
    }

    /**
     * @dev Pausable overrides. Halts all transfers (mint and transfer) when paused.
     */
    function _beforeTokenTransfer(
        address from,
        address to,
        uint256 amount
    ) internal override whenNotPaused {
        super._beforeTokenTransfer(from, to, amount);
    }

    function pause() public onlyOwner nonReentrant whenNotPaused {
        _pause();
    }

    function unpause() public onlyOwner nonReentrant whenPaused {
        _unpause();
    }
}
