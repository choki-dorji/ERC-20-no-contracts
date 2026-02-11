import { network } from "hardhat";

async function main() {
    const { ethers, networkName } = await network.connect();

    console.log(`Deploying MyToken to ${networkName}...`);

    console.log(ethers)

    // Deploy the contract
    
}
main().catch((error) => {
    console.error("❌ Deployment failed:", error);
    process.exit(1);
});