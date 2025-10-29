const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("VotingSystem", function () {
  let VotingSystem;
  let votingSystem;
  let owner;
  let voter1;
  let voter2;
  let candidate1;
  let candidate2;

  beforeEach(async function () {
    [owner, voter1, voter2, candidate1, candidate2] = await ethers.getSigners();
    VotingSystem = await ethers.getContractFactory("VotingSystem");
    votingSystem = await VotingSystem.deploy();
    await votingSystem.deployed();
  });

  describe("Election Creation", function () {
    it("Should create a new election", async function () {
      const startTime = Math.floor(Date.now() / 1000) + 300; // Start in 5 minutes
      const endTime = startTime + 3600; // End after 1 hour

      await expect(votingSystem.createElection("Test Election", startTime, endTime))
        .to.emit(votingSystem, "ElectionCreated")
        .withArgs(
          ethers.utils.solidityKeccak256(
            ["string", "uint256", "uint256"],
            ["Test Election", startTime, endTime]
          ),
          "Test Election",
          startTime,
          endTime
        );
    });

    it("Should not allow non-owner to create election", async function () {
      const startTime = Math.floor(Date.now() / 1000) + 300;
      const endTime = startTime + 3600;

      await expect(
        votingSystem.connect(voter1).createElection("Test Election", startTime, endTime)
      ).to.be.revertedWith("Ownable: caller is not the owner");
    });
  });

  describe("Voter Registration", function () {
    it("Should register a voter", async function () {
      await expect(votingSystem.registerVoter(voter1.address))
        .to.emit(votingSystem, "VoterRegistered")
        .withArgs(voter1.address);
    });

    it("Should not register same voter twice", async function () {
      await votingSystem.registerVoter(voter1.address);
      await expect(votingSystem.registerVoter(voter1.address))
        .to.be.revertedWith("Voter already registered");
    });
  });

  describe("Voting Process", function () {
    let electionId;

    beforeEach(async function () {
      const startTime = Math.floor(Date.now() / 1000) + 300;
      const endTime = startTime + 3600;

      await votingSystem.createElection("Test Election", startTime, endTime);
      electionId = ethers.utils.solidityKeccak256(
        ["string", "uint256", "uint256"],
        ["Test Election", startTime, endTime]
      );

      await votingSystem.addCandidate(electionId, candidate1.address, "Candidate 1");
      await votingSystem.registerVoter(voter1.address);
    });

    it("Should not allow voting before election starts", async function () {
      await expect(
        votingSystem.connect(voter1).castVote(electionId, candidate1.address)
      ).to.be.revertedWith("Election has not started");
    });

    it("Should not allow unregistered voters to vote", async function () {
      await expect(
        votingSystem.connect(voter2).castVote(electionId, candidate1.address)
      ).to.be.revertedWith("Not a registered voter");
    });
  });

  describe("Results", function () {
    it("Should not show results before election ends", async function () {
      const startTime = Math.floor(Date.now() / 1000) + 300;
      const endTime = startTime + 3600;

      await votingSystem.createElection("Test Election", startTime, endTime);
      const electionId = ethers.utils.solidityKeccak256(
        ["string", "uint256", "uint256"],
        ["Test Election", startTime, endTime]
      );

      await expect(
        votingSystem.getElectionResults(electionId)
      ).to.be.revertedWith("Election is not over");
    });
  });
});