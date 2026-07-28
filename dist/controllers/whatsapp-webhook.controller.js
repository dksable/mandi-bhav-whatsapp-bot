import { env } from '../config/env.js';
import { whatsappWebhookSchema } from '../schemas/whatsapp-webhook.schema.js';
import { WhatsAppEventService } from '../services/whatsapp-event.service.js';
import { timingSafeEqualStrings } from '../security/whatsapp-signature.js';
import { logger } from '../utils/logger.js';
import { sendWebhookAcknowledgement } from '../utils/webhook-response.js';
const whatsappEventService = new WhatsAppEventService();
const readQueryValue = (value) => typeof value === 'string' && value.trim().length > 0 ? value.trim() : null;
export const verifyWhatsAppWebhookController = (req, res) => {
    const mode = readQueryValue(req.query['hub.mode']);
    const verifyToken = readQueryValue(req.query['hub.verify_token']);
    const challenge = readQueryValue(req.query['hub.challenge']);
    if (env.whatsapp.enabled &&
        mode === 'subscribe' &&
        verifyToken !== null &&
        challenge !== null &&
        timingSafeEqualStrings(verifyToken, env.whatsapp.verifyToken)) {
        res.status(200).type('text/plain').send(challenge);
        return;
    }
    res.sendStatus(challenge === null ? 400 : 403);
};
export const receiveWhatsAppWebhookController = (req, res) => {
    if (!env.whatsapp.enabled) {
        res.sendStatus(503);
        return;
    }
    const parsedPayload = whatsappWebhookSchema.safeParse(req.body);
    if (!parsedPayload.success) {
        res.status(400).json({
            success: false,
            message: 'Invalid WhatsApp webhook payload',
            requestId: req.requestId,
        });
        return;
    }
    sendWebhookAcknowledgement(res);
    void whatsappEventService
        .processEvent(parsedPayload.data, { requestId: req.requestId })
        .catch((error) => {
        logger.error('WhatsApp webhook processing failed after acknowledgement', {
            requestId: req.requestId,
            message: error instanceof Error ? error.message : 'Unknown error',
        });
    });
};
//# sourceMappingURL=whatsapp-webhook.controller.js.map