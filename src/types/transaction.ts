export type TransactionType = 'external' | 'internal' | 'erc20' | 'erc721' | 'erc1155' | 'contract';

export interface Transaction {
    transactionHash: string;
    dateTime: string;
    fromAddress: string;
    toAddress: string;
    transactionType: TransactionType;
    assetContractAddress?: string;
    assetSymbol?: string;
    tokenId?: string | number | null;
    value: string;
    gasFee: number;
}