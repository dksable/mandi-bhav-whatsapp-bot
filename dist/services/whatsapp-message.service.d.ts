import { WhatsAppClient } from '../clients/whatsapp.client.js';
import type { WhatsAppSendMessageResult } from '../types/whatsapp.types.js';
export declare class WhatsAppMessageService {
    private readonly whatsappClient;
    constructor(whatsappClient?: WhatsAppClient);
    sendTextReply(input: {
        to: string;
        replyText: string;
        incomingMessageId?: string | undefined;
    }, options: {
        requestId: string;
    }): Promise<WhatsAppSendMessageResult>;
}
