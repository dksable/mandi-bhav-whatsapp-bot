import type { RequestHandler } from 'express';
import { env } from '../config/env.js';
import { verifyWhatsAppSignature } from '../security/whatsapp-signature.js';
import { errorResponse } from '../utils/response.js';

export const whatsappSignatureMiddleware: RequestHandler = (req, res, next) => {
  if (!env.whatsapp.signatureValidationEnabled) {
    next();
    return;
  }

  const signatureHeader = req.header('X-Hub-Signature-256');

  if (
    !req.rawBody ||
    !verifyWhatsAppSignature(
      req.rawBody,
      signatureHeader,
      env.whatsapp.appSecret,
    )
  ) {
    errorResponse(res, 'Invalid webhook signature', 401, {
      requestId: req.requestId,
    });
    return;
  }

  next();
};
