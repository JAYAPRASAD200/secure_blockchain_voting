// scripts/deploy.js
const hre = require("hardhat");
const fs = require("fs");
const path = require("path");

async function main() {
  console.log(`Running deploy script on network: ${hre.network.name} (chainId: ${hre.network.config.chainId || "unknown"})`);

  // Get the Contract factory
  const VotingSystem = await hre.ethers.getContractFactory("VotingSystem");

  // Deploy the contract
  console.log("Deploying VotingSystem...");
  const votingSystem = await VotingSystem.deploy();
  await votingSystem.deployed();

  console.log("VotingSystem deployed to:", votingSystem.address);

  // --- write deployed address to deployedAddress.txt (for CI or quick grep)
  const deployedTxtPath = path.join(__dirname, "deployedAddress.txt");
  try {
    fs.writeFileSync(deployedTxtPath, votingSystem.address + "\n", { encoding: "utf8" });
    console.log(`Deployed address written to ${deployedTxtPath}`);
  } catch (err) {
    console.warn("Failed to write deployedAddress.txt:", err);
  }

  // --- Save the contract address to .env.local (project root)
  const envPath = path.join(__dirname, "..", ".env.local");

  let envContent = "";
  if (fs.existsSync(envPath)) {
    envContent = fs.readFileSync(envPath, "utf8");
  }

  const contractAddressLine = `NEXT_PUBLIC_VOTING_CONTRACT_ADDRESS=${votingSystem.address}`;
  const rpcLine = `NEXT_PUBLIC_RPC_URL=http://127.0.0.1:8545`; // optional default for local dev

  // ensure we keep other env values; replace or append
  if (envContent.match(/NEXT_PUBLIC_VOTING_CONTRACT_ADDRESS\s*=/)) {
    envContent = envContent.replace(/NEXT_PUBLIC_VOTING_CONTRACT_ADDRESS\s*=.*/g, contractAddressLine);
  } else {
    if (envContent.length && !envContent.endsWith("\n")) envContent += "\n";
    envContent += contractAddressLine + "\n";
  }

  // add RPC URL if not present (won't overwrite if user set one)
  if (!envContent.match(/NEXT_PUBLIC_RPC_URL\s*=/)) {
    envContent += rpcLine + "\n";
  }

  try {
    fs.writeFileSync(envPath, envContent, { encoding: "utf8" });
    console.log("Contract address saved to .env.local");
  } catch (err) {
    console.warn("Failed to write .env.local:", err);
  }

  // For easier testing, we'll create a sample election
  const startTime = Math.floor(Date.now() / 1000) + 300; // Starts in 5 minutes
  const endTime = startTime + 3600; // Ends in 1 hour after start

  console.log("Creating sample election (start in 5 minutes)...");
  const tx = await votingSystem.createElection("Sample Election", startTime, endTime);
  const receipt = await tx.wait();
  console.log("Sample election created, txHash:", receipt.transactionHash);
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error("Deploy script failed:", error);
    process.exit(1);
  });
