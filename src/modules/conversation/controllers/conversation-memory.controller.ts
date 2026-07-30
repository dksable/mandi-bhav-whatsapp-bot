import type { Request, Response } from 'express';
import { successResponse } from '../../../utils/response.js';
import { conversationMemoryService } from '../services/conversation-memory.service.js';

export class ConversationMemoryController {
  public async clear(req: Request, res: Response): Promise<void> {
    const body = req.body as { phoneNumber?: unknown };
    const phoneNumber =
      typeof body.phoneNumber === 'string' ? body.phoneNumber : null;

    if (phoneNumber) {
      await conversationMemoryService.clearConversation(phoneNumber);
    }

    successResponse(res, 'Conversation memory cleared successfully', null);
  }
}
