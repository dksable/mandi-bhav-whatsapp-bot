import { Router } from 'express';
import { parseMessageController, searchMessageController, } from '../controllers/message.controller.js';
export const messageRouter = Router();
messageRouter.post('/parse', parseMessageController);
messageRouter.post('/search', searchMessageController);
//# sourceMappingURL=message.routes.js.map