import type { Response } from 'express';

export const sendWebhookAcknowledgement = (res: Response): void => {
  res.sendStatus(200);
};
