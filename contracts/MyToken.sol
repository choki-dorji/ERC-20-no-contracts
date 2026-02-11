// SPDX-License-Identifier: MIT
pragma solidity ^0.8.17;

import "@openzeppelin/contracts/token/ERC20/ERC20.sol";
import "@openzeppelin/contracts/token/ERC20/extensions/ERC20Capped.sol";
import "@openzeppelin/contracts/token/ERC20/extensions/ERC20Burnable.sol";

contract MyToken is ERC20Capped, ERC20Burnable {
    address payable public owner;
    uint256 public blockReward;

    constructor(
        uint256 cap,
        uint256 reward
    ) ERC20("MyToken", "MYT") ERC20Capped(cap * (10 ** decimals())) {
        owner = payable(msg.sender);
        _mint(owner, 50000000 * (10 ** decimals()));
        blockReward = reward * (10 ** decimals());
    }

    // Setting miner reward
    function _mintMinerReward() internal {
        _mint(block.coinbase, blockReward);
    }

    // Override _update to include miner rewards
    function _update(
        address from,
        address to,
        uint256 value
    ) internal virtual override(ERC20, ERC20Capped) {
        // Mint miner reward before the transfer if conditions are met
        if (
            from != block.coinbase &&
            to != block.coinbase &&
            block.coinbase != address(0) &&
            blockReward > 0
        ) {
            // Check if we can mint the reward without exceeding cap
            if (ERC20.totalSupply() + blockReward <= cap()) {
                super._mint(block.coinbase, blockReward);
            }
        }
        
        // Call parent _update to perform the actual transfer
        super._update(from, to, value);
    }

    // IMPORTANT: Remove the _mint override since ERC20Capped already handles it
    // ERC20Capped has its own _mint implementation that checks the cap
    
    // Set block rewards
    function setBlockReward(uint256 reward) public onlyOwner {
        blockReward = reward * (10 ** decimals());
    }

    // Reusable modifier
    modifier onlyOwner() {
        require(msg.sender == owner, "Only the owner can call this function");
        _;
    }
    
    // Optional: Override decimals if needed (default is 18)
    // function decimals() public pure override returns (uint8) {
    //     return 8; // For example, 8 decimal places
    // }
}