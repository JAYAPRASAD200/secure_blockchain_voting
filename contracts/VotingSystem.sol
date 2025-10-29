// SPDX-License-Identifier: MIT
pragma solidity ^0.8.0;

import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/security/ReentrancyGuard.sol";

contract VotingSystem is Ownable, ReentrancyGuard {
    struct Election {
        string name;
        uint256 startTime;
        uint256 endTime;
        bool isActive;
        address[] candidates;
        mapping(address => string) candidateNames;
        mapping(address => uint256) voteCount;
    }

    struct Vote {
        address voter;
        address candidate;
        uint256 timestamp;
    }

    mapping(bytes32 => Election) public elections;
    mapping(address => mapping(bytes32 => bool)) public hasVoted;
    bytes32[] public electionIds;
    mapping(address => bool) public registeredVoters;
    mapping(bytes32 => Vote[]) private electionVotes;

    event ElectionCreated(bytes32 electionId, string name, uint256 startTime, uint256 endTime);
    // Index electionId and voter so off-chain clients can efficiently filter VoteCast events
    event VoteCast(bytes32 indexed electionId, address indexed voter, address candidate);
    event VoterRegistered(address voter);
    event CandidateAdded(bytes32 electionId, address candidate, string name);

    modifier onlyDuringElection(bytes32 electionId) {
        require(elections[electionId].isActive, "Election is not active");
        require(block.timestamp >= elections[electionId].startTime, "Election has not started");
        require(block.timestamp <= elections[electionId].endTime, "Election has ended");
        _;
    }

    modifier onlyRegisteredVoter() {
        require(registeredVoters[msg.sender], "Not a registered voter");
        _;
    }

    function createElection(
        string memory name,
        uint256 startTime,
        uint256 endTime
    ) external onlyOwner {
        require(startTime > block.timestamp, "Start time must be in the future");
        require(endTime > startTime, "End time must be after start time");

        bytes32 electionId = keccak256(abi.encodePacked(name, startTime, endTime));
        Election storage election = elections[electionId];
        election.name = name;
        election.startTime = startTime;
        election.endTime = endTime;
        election.isActive = true;

        electionIds.push(electionId);
        emit ElectionCreated(electionId, name, startTime, endTime);
    }

    function addCandidate(bytes32 electionId, address candidate, string memory name) external onlyOwner {
        require(elections[electionId].isActive, "Election does not exist");
        require(elections[electionId].startTime > block.timestamp, "Election has already started");

        elections[electionId].candidates.push(candidate);
        elections[electionId].candidateNames[candidate] = name;
        emit CandidateAdded(electionId, candidate, name);
    }

    function registerVoter(address voter) external onlyOwner {
        require(!registeredVoters[voter], "Voter already registered");
        registeredVoters[voter] = true;
        emit VoterRegistered(voter);
    }

    function castVote(bytes32 electionId, address candidate) 
        external 
        onlyRegisteredVoter 
        onlyDuringElection(electionId) 
        nonReentrant 
    {
        require(!hasVoted[msg.sender][electionId], "Already voted in this election");
        require(isCandidateInElection(electionId, candidate), "Invalid candidate");

        hasVoted[msg.sender][electionId] = true;
        elections[electionId].voteCount[candidate]++;

        Vote memory newVote = Vote({
            voter: msg.sender,
            candidate: candidate,
            timestamp: block.timestamp
        });
        electionVotes[electionId].push(newVote);

        emit VoteCast(electionId, msg.sender, candidate);
    }

    function getElectionResults(bytes32 electionId) external view returns (
        address[] memory candidates,
        string[] memory names,
        uint256[] memory votes
    ) {
        require(block.timestamp > elections[electionId].endTime, "Election is not over");
        
        Election storage election = elections[electionId];
        candidates = election.candidates;
        names = new string[](candidates.length);
        votes = new uint256[](candidates.length);

        for (uint i = 0; i < candidates.length; i++) {
            names[i] = election.candidateNames[candidates[i]];
            votes[i] = election.voteCount[candidates[i]];
        }

        return (candidates, names, votes);
    }

    function getElectionVotes(bytes32 electionId) external view onlyOwner returns (Vote[] memory) {
        require(block.timestamp > elections[electionId].endTime, "Election is not over");
        return electionVotes[electionId];
    }

    function isCandidateInElection(bytes32 electionId, address candidate) internal view returns (bool) {
        address[] memory candidates = elections[electionId].candidates;
        for (uint i = 0; i < candidates.length; i++) {
            if (candidates[i] == candidate) {
                return true;
            }
        }
        return false;
    }

    function getActiveElections() external view returns (bytes32[] memory activeElections) {
        uint256 count = 0;
        for (uint i = 0; i < electionIds.length; i++) {
            if (elections[electionIds[i]].isActive) {
                count++;
            }
        }

        activeElections = new bytes32[](count);
        uint256 index = 0;
        for (uint i = 0; i < electionIds.length; i++) {
            if (elections[electionIds[i]].isActive) {
                activeElections[index] = electionIds[i];
                index++;
            }
        }

        return activeElections;
    }
}