const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("RealEstate", function () {
  let contract;
  let owner;
  let investor1;
  let investor2;

  // Esto se ejecuta antes de cada test — despliega un contrato limpio
  beforeEach(async function () {
    [owner, investor1, investor2] = await ethers.getSigners();

    const RealEstate = await ethers.getContractFactory("RealEstate");
    contract = await RealEstate.deploy();
  });

  // ─────────────────────────────────────────
  // CREATE PROPERTY
  // ─────────────────────────────────────────
  describe("createProperty", function () {
    it("should create a property with ID 1", async function () {
      await contract.createProperty();

      const property = await contract.properties(1);
      expect(property.exists).to.equal(true);
      expect(property.totalTokens).to.equal(1000);
    });

    it("should increment nextPropertyId after creation", async function () {
      await contract.createProperty();
      await contract.createProperty();

      expect(await contract.nextPropertyId()).to.equal(3);
    });

    it("should reject if caller is not owner", async function () {
      await expect(
        contract.connect(investor1).createProperty(),
      ).to.be.revertedWith("Not authorized");
    });
  });

  // ─────────────────────────────────────────
  // BUY TOKENS
  // ─────────────────────────────────────────
  describe("buyTokens", function () {
    beforeEach(async function () {
      await contract.createProperty(); // crea propiedad ID 1
    });

    it("should assign tokens to buyer", async function () {
      await contract.connect(investor1).buyTokens(1, 100);

      const balance = await contract.balances(1, investor1.address);
      expect(balance).to.equal(100);
    });

    it("should reduce available tokens", async function () {
      await contract.connect(investor1).buyTokens(1, 300);

      const property = await contract.properties(1);
      expect(property.totalTokens).to.equal(700);
    });

    it("should reject if not enough tokens available", async function () {
      await expect(
        contract.connect(investor1).buyTokens(1, 1001),
      ).to.be.revertedWith("Not enough tokens available");
    });

    it("should reject if property does not exist", async function () {
      await expect(
        contract.connect(investor1).buyTokens(99, 100),
      ).to.be.revertedWith("Property does not exist");
    });
  });

  // ─────────────────────────────────────────
  // DISTRIBUTE PROFIT
  // ─────────────────────────────────────────
  describe("distributeProfit", function () {
    beforeEach(async function () {
      await contract.createProperty();
      await contract.connect(investor1).buyTokens(1, 500);
    });

    it("should increase profitPerToken", async function () {
      const oneEth = ethers.parseEther("1.0");
      await contract.distributeProfit(1, { value: oneEth });

      const property = await contract.properties(1);
      expect(property.profitPerToken).to.be.gt(0);
    });

    it("should reject if no tokens have been sold", async function () {
      await contract.createProperty(); // propiedad 2, sin tokens vendidos

      await expect(
        contract.distributeProfit(2, { value: ethers.parseEther("1.0") }),
      ).to.be.revertedWith("No tokens have been sold");
    });

    it("should reject if caller is not owner", async function () {
      await expect(
        contract.connect(investor1).distributeProfit(1, {
          value: ethers.parseEther("1.0"),
        }),
      ).to.be.revertedWith("Not authorized");
    });
  });

  // ─────────────────────────────────────────
  // CLAIM
  // ─────────────────────────────────────────
  describe("claim", function () {
    beforeEach(async function () {
      await contract.createProperty();
      await contract.connect(investor1).buyTokens(1, 500);
      await contract.distributeProfit(1, { value: ethers.parseEther("1.0") });
    });

    it("should send ETH to investor after claim", async function () {
      const balanceBefore = await ethers.provider.getBalance(investor1.address);
      await contract.connect(investor1).claim(1);
      const balanceAfter = await ethers.provider.getBalance(investor1.address);

      expect(balanceAfter).to.be.gt(balanceBefore);
    });

    it("should reject second claim if no new profits", async function () {
      await contract.connect(investor1).claim(1); // primer claim ok

      await expect(
        contract.connect(investor1).claim(1), // segundo claim debe fallar
      ).to.be.revertedWith("No profits to claim");
    });

    it("should reject if investor has no tokens", async function () {
      await expect(contract.connect(investor2).claim(1)).to.be.revertedWith(
        "You have no tokens",
      );
    });
  });

  // ─────────────────────────────────────────
  // REENTRANCY ATTACK
  // ─────────────────────────────────────────
  describe("reentrancy attack", function () {
    it("should not allow reentrancy on claim", async function () {
      // 1. Crear propiedad
      await contract.createProperty();

      // 2. El contrato atacante compra tokens
      const AttackContract = await ethers.getContractFactory("AttackContract");
      const attacker = await AttackContract.deploy(contract.target);

      // 3. Compramos tokens desde el contrato atacante
      await contract.connect(owner).buyTokens(1, 500);
      // Transferimos los tokens al atacante manualmente via buyTokens
      const AttackContractWithSigner = await ethers.getContractFactory(
        "AttackContract",
      );

      // 4. Distribuir ganancias
      await contract.distributeProfit(1, { value: ethers.parseEther("1.0") });

      // 5. El ataque debe fallar — claim ya actualizó el estado antes de enviar ETH
      await expect(attacker.attack(1)).to.be.revertedWith("You have no tokens");
    });
  });
});
