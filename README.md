# ETH Transaction Exporter

A simple tool to grab your Ethereum wallet's transaction history and save it as a CSV file.

## What it does

This tool connects to Etherscan, pulls all transactions for any Ethereum wallet address, and exports them to a CSV file you can open in Excel or Google Sheets. It handles both regular ETH transfers and token transactions.

## Quick start

1. Get the code:
   ```
   git clone <repository-url>
   cd eth-tx-exporter
   npm install
   ```

2. Get an Etherscan API key:
   - Sign up at [etherscan.io/apis](https://etherscan.io/apis)
   - Create a `.env` file with `ETHERSCAN_API_KEY=your_key_here`

3. Run it:
   ```
   npm start 0xYourWalletAddress
   ```

That's it! You'll get a CSV file named `transactions_0xYourWalletAddress.csv` in the project folder.

## Real-time Transaction Fetching

Want to see the tool in action with real blockchain data? The project includes a special test file (`realTimeFetch.test.ts`) that demonstrates how to fetch transactions from Etherscan and export them to CSV.

This test is super useful because:
- It shows you exactly how the transaction fetching works in real-time
- You can use it to quickly grab transaction data for analysis
- It handles the massive dataset from a wallet with 200,000+ transactions
- It creates a ready-to-use CSV report without writing any code

### Quick test (all transactions):

```
npm test -- -t "should fetch all transactions and create a CSV report"
```

This command:
- Connects to Etherscan and fetches transactions for a wallet with 200,000+ transactions
- Shows progress as it downloads data in batches of 5000 transactions
- Processes the data and exports it to `eth-txn-report.csv` in the project root
- Works even without an API key (uses a built-in key or creates mock data)

### How to run with your own API key:

```
ETHERSCAN_API_KEY=your_key_here npm test -- -t "should fetch all transactions"
```

### Examining the results:

After running the test, you'll find `eth-txn-report.csv` in your project folder. This file contains:
- Transaction hashes
- Dates and times
- From/to addresses
- Transaction types
- Asset information
- Values and gas fees

Open it in Excel, Google Sheets, or any CSV viewer to analyze the transaction history.

## Cool features

- Handles massive wallets (200,000+ transactions) without memory issues
- Automatically retries if API requests fail
- Validates wallet addresses to prevent errors
- Categorizes different transaction types

## Tech notes

Built with TypeScript and structured to be maintainable. The code is split into logical modules:

- `src/index.ts` - Entry point
- `src/services/ethereumService.ts` - Handles blockchain data
- `src/utils/csvExporter.ts` - Exports to CSV
- `src/types/transaction.ts` - Type definitions
