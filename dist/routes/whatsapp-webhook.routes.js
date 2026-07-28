import { Router } from 'express';
import { receiveWhatsAppWebhookController, verifyWhatsAppWebhookController, } from '../controllers/whatsapp-webhook.controller.js';
import { requireRawBodyMiddleware } from '../middleware/raw-body.middleware.js';
import { whatsappSignatureMiddleware } from '../middleware/whatsapp-signature.middleware.js';
export const whatsappWebhookRouter = Router();
whatsappWebhookRouter.get('/', verifyWhatsAppWebhookController);
whatsappWebhookRouter.post('/', requireRawBodyMiddleware, whatsappSignatureMiddleware, receiveWhatsAppWebhookController);
//# sourceMappingURL=whatsapp-webhook.routes.js.map