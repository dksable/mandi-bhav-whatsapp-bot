import { WhatsAppClient } from '../clients/whatsapp.client.js';
export class WhatsAppMessageService {
    whatsappClient;
    constructor(whatsappClient = new WhatsAppClient()) {
        this.whatsappClient = whatsappClient;
    }
    async sendTextReply(input, options) {
        return this.whatsappClient.sendTextMessage({
            to: input.to,
            body: input.replyText,
            contextMessageId: input.incomingMessageId,
        }, options);
    }
}
//# sourceMappingURL=whatsapp-message.service.js.map