import {Transaction, TransactionType} from '../types/transaction';
import {fetchAllTransactions} from '../utils/etherscanApi';

export class EthereumService {
    constructor(private apiKey: string) {}
    
    /**
     * Fetches all transactions for a wallet address from Etherscan and maps them to Transaction objects.
     * 
     * @param walletAddress - Ethereum wallet address to fetch transactions for
     * @param chunkSize - Number of transactions to fetch per request (default: 5000)
     * @returns Promise<Transaction[]> - All transactions for the wallet
     */
    async fetchTransactions(walletAddress: string, chunkSize: number = 5000): Promise<Transaction[]> {
        try {
            // Use the common utility function to fetch transactions
            const rawTransactions = await fetchAllTransactions(
                walletAddress, 
                this.apiKey, 
                chunkSize
            );
            
            // Map the raw transactions to our Transaction type
            return rawTransactions.map((tx: any) => {
                let transactionType: TransactionType = 'external';

                if (tx.isError === '1') {
                    transactionType = 'internal';
                } else if (tx.contractAddress) {
                    transactionType = 'contract';
                } else if (tx.functionName && tx.functionName.includes('transfer')) {
                    if (tx.tokenName) {
                        if (tx.tokenID) {
                            transactionType = tx.tokenID && Number(tx.tokenID) > 0 ? 'erc721' : 'erc20';
                        } else {
                            transactionType = 'erc20';
                        }
                    }
                }

                return {
                    transactionHash: tx.hash,
                    dateTime: new Date(Number(tx.timeStamp) * 1000).toISOString(),
                    fromAddress: tx.from,
                    toAddress: tx.to,
                    transactionType: transactionType,
                    assetContractAddress: tx.contractAddress || '',
                    assetSymbol: tx.tokenSymbol || 'ETH',
                    tokenId: tx.tokenID || null,
                    value: tx.value,
                    gasFee: Number(tx.gasPrice) * Number(tx.gasUsed),
                };
            });
        } catch (error: any) {
            console.error('Error in fetchTransactions:', error.message);
            throw new Error(`Failed to fetch transactions: ${error.message}`);
        }
    }
}