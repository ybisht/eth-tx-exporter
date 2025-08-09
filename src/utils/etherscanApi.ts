import axios from 'axios';

export interface EtherscanTxResponse {
    status: string;
    message: string;
    result: any[];
}

/**
 * Fetches all transactions for an Ethereum address from Etherscan in paginated batches.
 * Waits between requests to avoid rate limiting. Logs progress after each batch.
 * 
 * @param address - Ethereum wallet address to fetch transactions for
 * @param apiKey - Etherscan API key
 * @param maxPerPage - Number of transactions to fetch per request (default: 5000)
 * @param startblock - Block number to start fetching from (default: 0)
 * @param endblock - Block number to end fetching at (default: 99999999)
 * @param action - API action to perform (default: 'txlist')
 * @returns Promise<any[]> - All transactions for the wallet
 */
export async function fetchAllTransactions(
    address: string,
    apiKey: string,
    maxPerPage: number = 5000,
    startblock: number = 0,
    endblock: number = 99999999,
    action: string = 'txlist'
): Promise<any[]> {
    const apiUrl = 'https://api.etherscan.io/api';
    let currentStartblock = startblock;
    let allTxs: any[] = [];
    let hasMore = true;
    let page = 1;

    while (hasMore) {
        try {
            const response = await axios.get(apiUrl, {
                params: {
                    module: 'account',
                    action: action,
                    address: address,
                    startblock: currentStartblock,
                    endblock: endblock,
                    sort: 'asc',
                    apikey: apiKey,
                },
            });

            const data = response.data as EtherscanTxResponse;

            if (data.status !== '1') {
                throw new Error('Error fetching transactions: ' + data.message);
            }

            const txs = data.result;
            allTxs = allTxs.concat(txs);

            // Log progress after each batch
            console.log(`Fetched ${txs.length} transactions in batch ${page}, total so far: ${allTxs.length}`);

            if (txs.length < maxPerPage) {
                hasMore = false;
            } else {
                currentStartblock = Number(txs[txs.length - 1].blockNumber) + 1;
                // Wait to avoid rate limiting
                await new Promise(res => setTimeout(res, 210));
                page++;
            }
        } catch (error: any) {
            // Implement retry logic for failed requests
            console.error(`Error in batch ${page}: ${error.message}`);
            
            // Wait longer before retrying
            await new Promise(res => setTimeout(res, 1000));
            
            // After 3 retries, throw the error
            if (page > 3) {
                throw error;
            }
            
            console.log(`Retrying batch ${page}...`);
        }
    }
    
    return allTxs;
}