import hardhatToolboxMochaEthersPlugin from "@nomicfoundation/hardhat-toolbox-mocha-ethers";
import { configVariable, defineConfig } from "hardhat/config";
import "@nomicfoundation/hardhat-ethers";
import "@nomicfoundation/hardhat-verify";
import "dotenv/config";

export default defineConfig({
  solidity: {
    version: "0.8.28",
    settings: {
      optimizer: {
        enabled: true,
        runs: 200,
      },
    },
  },
  networks: {
    // If you're using EDR simulated networks, keep them as is
    hardhatMainnet: {
      type: "edr-simulated",
      chainType: "l1",
    },
    hardhatOp: {
      type: "edr-simulated",
      chainType: "op",
    },
    sepolia: {
      type: "http",
      chainType: "l1",
      url: configVariable("SEPOLIA_RPC_URL"),
      accounts: [configVariable("SEPOLIA_PRIVATE_KEY")],
    },
    // SEI Networks with correct type
    seiTestnet: {
      type: "http",
      chainType: "l1",
      url: process.env.SEI_TESTNET_RPC_URL || "https://evm-rpc-testnet.sei-apis.com/",
      chainId: 1328,
      accounts: process.env.SEI_PRIVATE_KEY ? [process.env.SEI_PRIVATE_KEY] : [],
    },
    seiMainnet: {
      type: "http",
      chainType: "l1",
      url: process.env.SEI_MAINNET_RPC_URL || "https://evm-rpc.sei-apis.com/",
      chainId: 1329,
      accounts: process.env.SEI_PRIVATE_KEY ? [process.env.SEI_PRIVATE_KEY] : [],
    },
  },
  // etherscan: {
  //   apiKey: {
  //     seiTestnet: process.env.SEITRACE_API_KEY || "",
  //     seiMainnet: process.env.SEITRACE_API_KEY || "",
  //   },
  //   customChains: [
  //     {
  //       network: "seiTestnet",
  //       chainId: 1328,
  //       urls: {
  //         apiURL: "https://api-testnet.seitrace.com/api",
  //         browserURL: "https://testnet.seitrace.com"
  //       }
  //     },
  //     {
  //       network: "seiMainnet",
  //       chainId: 1329,
  //       urls: {
  //         apiURL: "https://api.seitrace.com/api",
  //         browserURL: "https://seitrace.com"
  //       }
  //     }
  //   ]
  // }
});