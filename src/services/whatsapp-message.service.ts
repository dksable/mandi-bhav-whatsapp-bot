import { WhatsAppClient } from '../clients/whatsapp.client.js';
import type { WhatsAppSendMessageResult } from '../types/whatsapp.types.js';

export class WhatsAppMessageService {
  public constructor(private readonly whatsappClient = new WhatsAppClient()) {}

  public async sendTextReply(
    input: {
      to: string;
      replyText: string;
      incomingMessageId?: string | undefined;
    },
    options: { requestId: string },
  ): Promise<WhatsAppSendMessageResult> {
    return this.whatsappClient.sendTextMessage(
      {
        to: input.to,
        body: input.replyText,
        contextMessageId: input.incomingMessageId,
      },
      options,
    );
  }
}
