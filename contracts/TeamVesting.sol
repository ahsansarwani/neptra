// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import "@openzeppelin/contracts/access/Ownable.sol";

/**
 * @title TeamVesting
 * @dev Linear vesting contract for the team token allocation.
 *
 * The team receives 18% of the 100,000,000 NEP supply (18,000,000 NEP),
 * vested linearly over 4 years with an optional cliff. The beneficiary claims
 * vested (but unclaimed) tokens at any time. Unvested tokens remain locked.
 *
 * Roles:
 * - owner: can revoke/forfeit unvested tokens back to the treasury (emergency)
 * - beneficiary: claims vested tokens
 */
contract TeamVesting is Ownable {
    IERC20 public immutable token;
    address public immutable beneficiary;
    uint256 public immutable start;
    uint256 public immutable duration;   // vesting period in seconds
    uint256 public immutable cliff;      // cliff period in seconds
    uint256 public immutable totalAmount;

uint256 public released; // cumulative amount already released to beneficiary
bool public revoked; // set true when unvested tokens are revoked back to owner

event Released(uint256 amount);
event Revoked(uint256 amount);

    constructor(
        IERC20 _token,
        address _beneficiary,
        uint256 _start,
        uint256 _duration,
        uint256 _cliff,
        uint256 _totalAmount
    ) {
        require(_beneficiary != address(0), "TeamVesting: zero beneficiary");
        require(_duration > 0, "TeamVesting: zero duration");
        require(_cliff <= _duration, "TeamVesting: cliff exceeds duration");
        require(_totalAmount > 0, "TeamVesting: zero amount");

        token = _token;
        beneficiary = _beneficiary;
        start = _start;
        duration = _duration;
        cliff = _cliff;
        totalAmount = _totalAmount;
    }

    /**
     * @dev Returns the total vested amount as of `time` (default: now).
     */
    function vested(uint256 time) public view virtual returns (uint256) {
        if (time < start) return 0;
        uint256 elapsed = time - start;
        if (elapsed >= duration) return totalAmount;
        if (elapsed < cliff) return 0;
        return (totalAmount * elapsed) / duration;
    }

    function vested() public view returns (uint256) {
        return vested(block.timestamp);
    }

    /**
     * @dev Amount vested but not yet claimed/released. Returns 0 if revoked.
     */
    function claimable() public view returns (uint256) {
        if (revoked) return 0;
        return vested() - released;
    }

    /**
     * @dev Claims vested tokens. Transfers claimable amount to beneficiary.
     * Reverts if the vesting has been revoked.
     */
    function claim() public {
        require(msg.sender == beneficiary, "TeamVesting: only beneficiary");
        require(!revoked, "TeamVesting: revoked");
        uint256 amount = claimable();
        require(amount > 0, "TeamVesting: nothing claimable");
        released += amount;
        token.transfer(beneficiary, amount);
        emit Released(amount);
    }

    /**
     * @dev Revokes all unvested tokens, transferring them back to the owner.
     * After revocation, no further claims are possible. Owner-only.
     */
    function revoke() public onlyOwner {
        require(!revoked, "TeamVesting: already revoked");
        uint256 unvested = totalAmount - vested();
        require(unvested > 0, "TeamVesting: nothing to revoke");
        revoked = true;
        released = totalAmount;
        token.transfer(owner(), unvested);
        emit Revoked(unvested);
    }

    /**
     * @dev Returns remaining unvested amount.
     */
    function unvested() public view returns (uint256) {
        return totalAmount - vested();
    }
}
