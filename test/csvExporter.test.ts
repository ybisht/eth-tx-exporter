import fs from 'fs';
import path from 'path';
import axios from 'axios';
import { exportTransactionsToCSV } from '../src/utils/csvExporter';
import { Transaction } from '../src/types/transaction';

// Mock axios
jest.mock('axios');
const mockAxios = axios as jest.Mocked<typeof axios>;

describe('exportTransactionsToCSV - slice fetch', () => {
    const testFile = path.resolve(__dirname, 'test_transactions.csv');

    const transactions: Transaction[] = [
        {
            transactionHash: '0xabc123',
            dateTime: '2023-01-01T00:00:00.000Z',
            fromAddress: '0xfrom',
            toAddress: '0xto',
            transactionType: 'external',
            assetContractAddress: '',
            assetSymbol: 'ETH',
            tokenId: null,
            value: '1000000000000000000',
            gasFee: 21000,
        },
    ];
    
    // Clean up after each test
    afterEach(() => {
        if (fs.existsSync(testFile)) fs.unlinkSync(testFile);
        jest.clearAllMocks();
    });

    it('should create a CSV file with correct content', () => {
        exportTransactionsToCSV(transactions, testFile);
        expect(fs.existsSync(testFile)).toBe(true);

        const content = fs.readFileSync(testFile, 'utf8');
        expect(content).toContain('Transaction Hash');
        expect(content).toContain('0xabc123');
        expect(content).toContain('ETH');
    });

    it('should export transactions from mocked etherscan API response', async () => {
        const mockTransactions = [
            {
                hash: '0xabc123',
                timeStamp: '1609459200',
                from: '0xsender1',
                to: '0xreceiver1',
                value: '1000000000000000000',
                gasUsed: '21000',
                gasPrice: '20000000000'
            },
            {
                hash: '0xdef456',
                timeStamp: '1609459300',
                from: '0xsender2',
                to: '0xreceiver2',
                value: '2000000000000000000',
                gasUsed: '21000',
                gasPrice: '20000000000'
            },
            {
                hash: '0xghi789',
                timeStamp: '1609459400',
                from: '0xsender3',
                to: '0xreceiver3',
                value: '3000000000000000000',
                gasUsed: '21000',
                gasPrice: '20000000000'
            }
        ];

        // Mock the API response
        mockAxios.get.mockResolvedValueOnce({
            data: {
                status: '1',
                message: 'OK',
                result: mockTransactions
            }
        });

        // Convert mock transactions to our Transaction type
        const txs: Transaction[] = mockTransactions.map((tx: any) => ({
            transactionHash: tx.hash,
            dateTime: new Date(Number(tx.timeStamp) * 1000).toISOString(),
            fromAddress: tx.from,
            toAddress: tx.to,
            transactionType: tx.to ? 'external' : 'contract',
            assetContractAddress: '',
            assetSymbol: 'ETH',
            tokenId: null,
            value: tx.value,
            gasFee: Number(tx.gasUsed) * Number(tx.gasPrice),
        }));

        exportTransactionsToCSV(txs, testFile);
        expect(fs.existsSync(testFile)).toBe(true);

        const content = fs.readFileSync(testFile, 'utf8');
        txs.forEach(tx => {
            expect(content).toContain(tx.transactionHash);
            expect(content).toContain(tx.fromAddress);
            expect(content).toContain(tx.toAddress);
        });
    });
});