import { Transaction } from '../types/transaction';
import fs from 'fs';
import path from 'path';

/**
 * Exports transactions to a CSV file using a memory-efficient streaming approach.
 * This function returns a Promise that resolves when the file has been completely written.
 *
 * @param transactions - Array of transactions to export
 * @param filename - Path to the output CSV file
 * @returns A Promise that resolves when the operation is complete.
 */
export function exportTransactionsToCSV(transactions: Transaction[], filename: string): Promise<void> {
    return new Promise((resolve, reject) => {
        const headers = [
            'Transaction Hash',
            'Date & Time',
            'From Address',
            'To Address',
            'Transaction Type',
            'Asset Contract Address',
            'Asset Symbol / Name',
            'Token ID',
            'Value / Amount',
            'Gas Fee (ETH)',
        ];

        const writeStream = fs.createWriteStream(path.resolve(filename));

        /* Attach a 'finish' event listener. This is fired when the stream has
            successfully flushed all data to the file.
        */
        writeStream.on('finish', () => {
            console.log('CSV stream finished writing.');
            resolve(); // This signals that the await can continue.
        });

        // Attach an 'error' event listener to handle any issues during the write process.
        writeStream.on('error', (error) => {
            console.error('Error writing to CSV stream:', error);
            reject(error);
        });

        // Write headers
        writeStream.write(headers.join(',') + '\n');

        // The rest of your batch processing logic remains the same.
        const batchSize = 1000;
        const totalBatches = Math.ceil(transactions.length / batchSize);

        for (let batchIndex = 0; batchIndex < totalBatches; batchIndex++) {
            const start = batchIndex * batchSize;
            const end = Math.min(start + batchSize, transactions.length);
            const batch = transactions.slice(start, end);

            if (transactions.length > 10000 && batchIndex % 10 === 0) {
                console.log(`CSV Export: Processing batch ${batchIndex + 1}/${totalBatches} (${Math.round((batchIndex + 1) / totalBatches * 100)}%)`);
            }

            for (const tx of batch) {
                const row = [
                    tx.transactionHash,
                    tx.dateTime,
                    tx.fromAddress,
                    tx.toAddress,
                    tx.transactionType,
                    tx.assetContractAddress || '',
                    tx.assetSymbol || '',
                    tx.tokenId || '',
                    tx.value,
                    tx.gasFee,
                ].join(',');

                writeStream.write(row + '\n');
            }
        }

        // Calling .end() is crucial. It tells the stream that you're done writing,
        // which will eventually trigger the 'finish' event.
        writeStream.end();
    });
}
