import axios, { AxiosError, type AxiosInstance } from 'axios';
import { env } from '../config/env.js';
import {
  whatsappSendTextPayloadSchema,
  type WhatsAppSendTextPayload,
} from '../schemas/whatsapp-send-message.schema.js';
import type {
  WhatsAppSendMessageResult,
  WhatsAppSendTextMessageInput,
} from '../types/whatsapp.types.js';
import { logger } from '../utils/logger.js';
import { maskPhoneNumber } from '../utils/phone-number-mask.js';

export class WhatsAppClientError extends Error {
  public constructor(
    message: string,
    public readonly statusCode: number,
    public readonly retryable: boolean,
  ) {
    super(message);
  }
}

const RETRYABLE_STATUS_CODES = new Set([429, 500, 502, 503, 504]);

const delay = async (ms: number): Promise<void> => {
  await new Promise((resolve) => {
    setTimeout(resolve, ms);
  });
};

const isRetryableAxiosError = (error: unknown): boolean => {
  if (!axios.isAxiosError(error)) {
    return false;
  }

  if (error.code === AxiosError.ECONNABORTED || error.code === 'ETIMEDOUT') {
    return true;
  }

  if (!error.response) {
    return true;
  }

  return RETRYABLE_STATUS_CODES.has(error.response.status);
};

const toClientError = (error: unknown): WhatsAppClientError => {
  if (!axios.isAxiosError(error)) {
    return new WhatsAppClientError('WhatsApp send failed', 502, false);
  }

  if (error.code === AxiosError.ECONNABORTED || error.code === 'ETIMEDOUT') {
    return new WhatsAppClientError('WhatsApp send timed out', 504, true);
  }

  const statusCode = error.response?.status ?? 502;

  return new WhatsAppClientError(
    'WhatsApp send failed',
    statusCode,
    RETRYABLE_STATUS_CODES.has(statusCode),
  );
};

export class WhatsAppClient {
  private readonly httpClient: AxiosInstance;

  public constructor(httpClient?: AxiosInstance) {
    this.httpClient =
      httpClient ??
      axios.create({
        baseURL: `${env.whatsapp.apiBaseUrl}/${env.whatsapp.graphApiVersion}`,
        timeout: env.whatsapp.requestTimeoutMs,
        headers: {
          Authorization: `Bearer ${env.whatsapp.accessToken}`,
          'Content-Type': 'application/json',
        },
      });
  }

  public async sendTextMessage(
    input: WhatsAppSendTextMessageInput,
    options: { requestId: string },
  ): Promise<WhatsAppSendMessageResult> {
    const payload = this.buildPayload(input);

    return this.sendPayload(payload, options, true);
  }

  private async sendPayload(
    payload: WhatsAppSendTextPayload,
    options: { requestId: string },
    allowContextRetry: boolean,
  ): Promise<WhatsAppSendMessageResult> {
    for (let attempt = 0; attempt <= env.whatsapp.maxRetries; attempt += 1) {
      try {
        const response = await this.httpClient.post<unknown>(
          `/${env.whatsapp.phoneNumberId}/messages`,
          payload,
        );

        logger.info('WhatsApp message sent', {
          requestId: options.requestId,
          statusCode: response.status,
          maskedRecipient: maskPhoneNumber(payload.to),
          retryCount: attempt,
        });

        const providerMessageId = this.extractProviderMessageId(response.data);

        return {
          providerMessageId,
          statusCode: response.status,
        };
      } catch (error) {
        const clientError = toClientError(error);

        if (
          allowContextRetry &&
          payload.context &&
          clientError.statusCode >= 400 &&
          clientError.statusCode < 500 &&
          clientError.statusCode !== 401 &&
          clientError.statusCode !== 403
        ) {
          const payloadWithoutContext = {
            messaging_product: payload.messaging_product,
            recipient_type: payload.recipient_type,
            to: payload.to,
            type: payload.type,
            text: payload.text,
          };
          logger.warn('Retrying WhatsApp send without reply context', {
            requestId: options.requestId,
            maskedRecipient: maskPhoneNumber(payload.to),
            statusCode: clientError.statusCode,
          });
          return this.sendPayload(payloadWithoutContext, options, false);
        }

        if (
          attempt >= env.whatsapp.maxRetries ||
          !clientError.retryable ||
          !isRetryableAxiosError(error)
        ) {
          logger.error('WhatsApp message send failed', {
            requestId: options.requestId,
            maskedRecipient: maskPhoneNumber(payload.to),
            statusCode: clientError.statusCode,
          });
          throw clientError;
        }

        logger.warn('Retrying WhatsApp message send', {
          requestId: options.requestId,
          maskedRecipient: maskPhoneNumber(payload.to),
          attempt: attempt + 1,
        });

        await delay(100 * 2 ** attempt);
      }
    }

    throw new WhatsAppClientError('WhatsApp send failed', 502, false);
  }

  private buildPayload(
    input: WhatsAppSendTextMessageInput,
  ): WhatsAppSendTextPayload {
    const payload = {
      messaging_product: 'whatsapp',
      recipient_type: 'individual',
      to: input.to,
      type: 'text',
      text: {
        preview_url: false,
        body: input.body,
      },
      ...(env.whatsapp.replyContextEnabled && input.contextMessageId
        ? {
            context: {
              message_id: input.contextMessageId,
            },
          }
        : {}),
    };

    return whatsappSendTextPayloadSchema.parse(payload);
  }

  private extractProviderMessageId(responseData: unknown): string | null {
    if (
      typeof responseData === 'object' &&
      responseData !== null &&
      'messages' in responseData &&
      Array.isArray(responseData.messages)
    ) {
      const [firstMessage] = responseData.messages as unknown[];

      if (
        typeof firstMessage === 'object' &&
        firstMessage !== null &&
        'id' in firstMessage &&
        typeof firstMessage.id === 'string'
      ) {
        return firstMessage.id;
      }
    }

    return null;
  }
}
