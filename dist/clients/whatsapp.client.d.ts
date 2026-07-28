import { type AxiosInstance } from 'axios';
import type { WhatsAppSendMessageResult, WhatsAppSendTextMessageInput } from '../types/whatsapp.types.js';
export declare class WhatsAppClientError extends Error {
    readonly statusCode: number;
    readonly retryable: boolean;
    constructor(message: string, statusCode: number, retryable: boolean);
}
export declare class WhatsAppClient {
    private readonly httpClient;
    constructor(httpClient?: AxiosInstance);
    sendTextMessage(input: WhatsAppSendTextMessageInput, options: {
        requestId: string;
    }): Promise<WhatsAppSendMessageResult>;
    private sendPayload;
    private buildPayload;
    private extractProviderMessageId;
}
