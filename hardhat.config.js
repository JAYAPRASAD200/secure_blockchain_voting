require("@nomiclabs/hardhat-waffle");
require("@nomiclabs/hardhat-ethers");
const config = require("./config.json");

/** @type import('hardhat/config').HardhatUserConfig */
module.exports = {
  solidity: "0.8.19",
  networks: {
    hardhat: {
      chainId: 1337
    },
    localhost: config.local
  },
  paths: {
    artifacts: './src/artifacts',
  },
}