import { expect } from "chai";
import hre from "hardhat";

describe("MyToken contract", function () {
  // global vars
  let Token;
  let myToken;
  let owner;
  let addr1;
  let addr2;
  let tokenCap = 100000000;
  let tokenBlockReward = 50;
  
  // Add token decimals for calculations
  const DECIMALS = 18;
  
  beforeEach(async function () {
    // Get the ContractFactory and Signers here.
    Token = await hre.ethers.getContractFactory("MyToken");
    [owner, addr1, addr2] = await hre.ethers.getSigners();
    myToken = await Token.deploy(tokenCap, tokenBlockReward);
  });
  
  describe("Deployment", function () {
    it("Should set the right owner", async function () {
      expect(await myToken.owner()).to.equal(owner.address);
    });
    
    it("Should assign the total supply of tokens to the owner", async function () {
      const ownerBalance = await myToken.balanceOf(owner.address);
      console.log("Owner balance:", ownerBalance.toString());
      console.log("Total supply:", (await myToken.totalSupply()).toString());
      expect(await myToken.totalSupply()).to.equal(ownerBalance);
    });
    
    it("Should set the max capped supply to the argument provided during deployment", async function () {
      const cap = await myToken.cap();
      expect(Number(hre.ethers.utils.formatEther(cap))).to.equal(tokenCap);
    });
    
    it("Should set the blockReward to the argument provided during deployment", async function () {
      const blockReward = await myToken.blockReward();
      expect(Number(hre.ethers.utils.formatEther(blockReward))).to.equal(
        tokenBlockReward
      );
    });
    
    it("Should mint initial 50 million tokens to owner", async function () {
      const ownerBalance = await myToken.balanceOf(owner.address);
      const expectedInitialSupply = 50000000n * (10n ** BigInt(DECIMALS));
      expect(ownerBalance.toString()).to.equal(expectedInitialSupply.toString());
    });
  });
  
  describe("Transactions", function () {
    it("Should transfer tokens between accounts", async function () {
      // Transfer 50 tokens from owner to addr1
      await myToken.transfer(addr1.address, 50);
      const addr1Balance = await myToken.balanceOf(addr1.address);
      expect(addr1Balance).to.equal(50);
      
      // Transfer 50 tokens from addr1 to addr2
      await myToken.connect(addr1).transfer(addr2.address, 50);
      const addr2Balance = await myToken.balanceOf(addr2.address);
      expect(addr2Balance).to.equal(50);
    });
    
    it("Should fail if sender doesn't have enough tokens", async function () {
      const initialOwnerBalance = await myToken.balanceOf(owner.address);
      
      // Try to send 1 token from addr1 (0 tokens) to owner
      await expect(
        myToken.connect(addr1).transfer(owner.address, 1)
      ).to.be.revertedWith("ERC20: transfer amount exceeds balance");
      
      // Owner balance shouldn't have changed
      expect(await myToken.balanceOf(owner.address)).to.equal(
        initialOwnerBalance
      );
    });
    
    it("Should update balances after transfers", async function () {
      const initialOwnerBalance = await myToken.balanceOf(owner.address);
      
      // Transfer 100 tokens from owner to addr1
      await myToken.transfer(addr1.address, 100);
      
      // Transfer another 50 tokens from owner to addr2
      await myToken.transfer(addr2.address, 50);
      
      // Check balances
      const finalOwnerBalance = await myToken.balanceOf(owner.address);
      expect(finalOwnerBalance).to.equal(initialOwnerBalance.sub(150));
      
      const addr1Balance = await myToken.balanceOf(addr1.address);
      expect(addr1Balance).to.equal(100);
      
      const addr2Balance = await myToken.balanceOf(addr2.address);
      expect(addr2Balance).to.equal(50);
    });
  });
  
  describe("Block Rewards", function () {
    it("Should allow only owner to set block reward", async function () {
      const newReward = 20;
      
      // Non-owner should not be able to set block reward
      await expect(
        myToken.connect(addr1).setBlockReward(newReward)
      ).to.be.revertedWith("Only the owner can call this function");
      
      // Owner should be able to set block reward
      await myToken.setBlockReward(newReward);
      const updatedReward = await myToken.blockReward();
      expect(Number(hre.ethers.utils.formatEther(updatedReward))).to.equal(newReward);
    });
    
    it("Should not mint block reward when block.coinbase is address(0)", async function () {
      // In Hardhat environment, block.coinbase is usually address(0)
      // So no miner reward should be minted
      const initialSupply = await myToken.totalSupply();
      
      // Make a transfer - should not mint miner reward
      await myToken.transfer(addr1.address, 100);
      
      const finalSupply = await myToken.totalSupply();
      expect(finalSupply).to.equal(initialSupply);
    });
  });
  
  describe("Cap Functionality", function () {
    it("Should prevent minting beyond cap", async function () {
      const cap = await myToken.cap();
      const currentSupply = await myToken.totalSupply();
      const remaining = cap.sub(currentSupply);
      
      // Set a block reward that would exceed cap if minted
      const bigReward = Number(hre.ethers.utils.formatEther(cap)) + 1;
      await myToken.setBlockReward(bigReward);
      
      // The transfer should still work (but no miner reward minted due to cap)
      await myToken.transfer(addr1.address, 100);
      
      // Total supply should not exceed cap
      const finalSupply = await myToken.totalSupply();
      expect(finalSupply).to.be.lte(cap);
    });
    
    it("Should respect the maximum cap", async function () {
      const cap = await myToken.cap();
      expect(await myToken.totalSupply()).to.be.lte(cap);
    });
  });
  
  describe("Burn Functionality", function () {
    it("Should allow token burning", async function () {
      // Give addr1 some tokens first
      await myToken.transfer(addr1.address, 1000);
      
      const initialBalance = await myToken.balanceOf(addr1.address);
      const initialSupply = await myToken.totalSupply();
      
      // Burn 500 tokens
      await myToken.connect(addr1).burn(500);
      
      const finalBalance = await myToken.balanceOf(addr1.address);
      const finalSupply = await myToken.totalSupply();
      
      expect(finalBalance).to.equal(initialBalance.sub(500));
      expect(finalSupply).to.equal(initialSupply.sub(500));
    });
    
    it("Should fail if burning more than balance", async function () {
      // Give addr1 100 tokens
      await myToken.transfer(addr1.address, 100);
      
      // Try to burn more than balance
      await expect(
        myToken.connect(addr1).burn(150)
      ).to.be.revertedWith("ERC20: burn amount exceeds balance");
    });
  });
});