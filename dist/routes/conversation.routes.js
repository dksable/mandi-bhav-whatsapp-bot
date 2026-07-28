import { Router } from 'express';
import { previewConversationController, respondToConversationController, } from '../controllers/conversation.controller.js';
export const conversationRouter = Router();
conversationRouter.post('/respond', respondToConversationController);
conversationRouter.post('/preview', previewConversationController);
//# sourceMappingURL=conversation.routes.js.map