import { successResponse } from '../../../utils/response.js';
import { conversationMemoryService } from '../services/conversation-memory.service.js';
export class ConversationMemoryController {
    async clear(req, res) {
        const body = req.body;
        const phoneNumber = typeof body.phoneNumber === 'string' ? body.phoneNumber : null;
        if (phoneNumber) {
            await conversationMemoryService.clearConversation(phoneNumber);
        }
        successResponse(res, 'Conversation memory cleared successfully', null);
    }
}
//# sourceMappingURL=conversation-memory.controller.js.map