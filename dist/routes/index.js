import { Router } from 'express';
import { API_ROUTES, APP_VERSION } from '../config/constants.js';
import { env } from '../config/env.js';
import { healthRouter } from './health.routes.js';
import { conversationRouter } from './conversation.routes.js';
import { locationRouter } from './location.routes.js';
import { mandiGovRouter, mandiRouter } from './mandi.routes.js';
import { messageRouter } from './message.routes.js';
import { smartSearchRouter } from './smart-search.routes.js';
import { whatsappWebhookRouter } from './whatsapp-webhook.routes.js';
export const router = Router();
router.get(API_ROUTES.root, (_req, res) => {
    res.status(200).json({
        name: env.appName,
        status: 'Running',
        version: APP_VERSION,
    });
});
router.use(API_ROUTES.health, healthRouter);
router.use(API_ROUTES.mandiPrices, mandiRouter);
router.use(API_ROUTES.mandi, mandiGovRouter);
router.use(API_ROUTES.location, locationRouter);
router.use(API_ROUTES.smartSearch, smartSearchRouter);
router.use(API_ROUTES.messages, messageRouter);
router.use(API_ROUTES.conversation, conversationRouter);
router.use(API_ROUTES.whatsappWebhook, whatsappWebhookRouter);
//# sourceMappingURL=index.js.map