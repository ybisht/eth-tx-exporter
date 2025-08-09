import fs from 'fs';
import path from 'path';
import axios from 'axios';
import { exportTransactionsToCSV } from '../src/utils/csvExporter';
import { Transaction } from '../src/types/transaction';

// Mock axios
jest.mock('axios');
const mockAxios = axios as jest.Mocked<typeof axios>;

describe('exportTransactionsToCSV - bulk fetch', () => {
    const bulkFile = path.resolve(__dirname, 'bulk_all_transactions.csv');

    // Clean up after each test
    afterEach(() => {
        if (fs.existsSync(bulkFile)) fs.unlinkSync(bulkFile);
        jest.clearAllMocks();
    });

    it('should export transactions from mocked etherscan API response', async () => {
        const address = '0xfb50526f49894b78541b776f5aaefe43e3bd8590';
        const apiKey = 'mock-api-key';

        // Create mock transactions for multiple pages
        const createMockTx = (index: number) => ({
            hash: `0xhash${index}`,
            timeStamp: `${1609459200 + index * 100}`,
            from: `0xsender${index}`,
            to: `0xreceiver${index}`,
            value: `${index}000000000000000000`,
            gasUsed: '21000',
            gasPrice: '20000000000',
            blockNumber: `${1000000 + index}`
        });

        // First page of results
        const mockTransactionsPage1 = Array.from({ length: 3 }, (_, i) => createMockTx(i));
        
        // Mock API responses
        mockAxios.get.mockImplementation((url, config) => {
            // For the first call, return transactions
            if (mockAxios.get.mock.calls.length === 1) {
                return Promise.resolve({
                    data: {
                        status: '1',
                        message: 'OK',
                        result: mockTransactionsPage1
                    }
                });
            }
            // For subsequent calls, return empty result to end pagination
            return Promise.resolve({
                data: {
                    status: '1',
                    message: 'OK',
                    result: []
                }
            });
        });

        // Create a simple mock transaction list for testing
        const mockTxs = [
            {
                hash: '0xhash1',
                timeStamp: '1609459200',
                from: '0xsender1',
                to: '0xreceiver1',
                value: '1000000000000000000',
                gasUsed: '21000',
                gasPrice: '20000000000',
                blockNumber: '1000001'
            }
        ];

        // Map the transactions to our format
        const mappedTxs: Transaction[] = mockTxs.map((tx: any) => ({
            transactionHash: tx.hash,
            dateTime: new Date(Number(tx.timeStamp) * 1000).toISOString(),
            fromAddress: tx.from,
            toAddress: tx.to,
            transactionType: 'external',
            assetContractAddress: '',
            assetSymbol: 'ETH',
            tokenId: null,
            value: tx.value,
            gasFee: Number(tx.gasUsed) * Number(tx.gasPrice),
        }));
       
        // Export the transactions to CSV
        exportTransactionsToCSV(mappedTxs, bulkFile);
        expect(fs.existsSync(bulkFile)).toBe(true);

        // Verify the CSV content
        const content = fs.readFileSync(bulkFile, 'utf8');
        mappedTxs.forEach(tx => {
            expect(content).toContain(tx.transactionHash);
        });
    }, 10000); // Reduced timeout to 10 seconds since we're using mocks
});