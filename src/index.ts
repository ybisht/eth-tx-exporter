import { EthereumService } from './services/ethereumService';
import { exportTransactionsToCSV } from './utils/csvExporter';
import * as dotenv from 'dotenv';
dotenv.config();

const apiKey = process.env.ETHERSCAN_API_KEY || '';
const walletAddress = process.argv[2];

if (!apiKey) {
    console.error('Missing ETHERSCAN_API_KEY environment variable.');
    process.exit(1);
}

if (!walletAddress) {
    console.error('Usage: npm start <walletAddress>');
    process.exit(1);
}

// Validate Ethereum address format
if (!/^0x[a-fA-F0-9]{40}$/.test(walletAddress)) {
    console.error('Invalid Ethereum wallet address format. Address must start with 0x followed by 40 hexadecimal characters.');
    process.exit(1);
}

const service = new EthereumService(apiKey);

(async () => {
    try {
        const transactions = await service.fetchTransactions(walletAddress);
        exportTransactionsToCSV(transactions, `transactions_${walletAddress}.csv`);
        console.log(`Exported ${transactions.length} transactions to CSV.`);
    } catch (err: any) {
        console.error('Error:', err.message);
    }
})();