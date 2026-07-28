import axios, { AxiosError } from 'axios';
import { env } from '../config/env.js';
import { whatsappSendTextPayloadSchema, } from '../schemas/whatsapp-send-message.schema.js';
import { logger } from '../utils/logger.js';
import { maskPhoneNumber } from '../utils/phone-number-mask.js';
export class WhatsAppClientError extends Error {
    statusCode;
    retryable;
    constructor(message, statusCode, retryable) {
        super(message);
        this.statusCode = statusCode;
        this.retryable = retryable;
    }
}
const RETRYABLE_STATUS_CODES = new Set([429, 500, 502, 503, 504]);
const delay = async (ms) => {
    await new Promise((resolve) => {
        setTimeout(resolve, ms);
    });
};
const isRetryableAxiosError = (error) => {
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
const toClientError = (error) => {
    if (!axios.isAxiosError(error)) {
        return new WhatsAppClientError('WhatsApp send failed', 502, false);
    }
    if (error.code === AxiosError.ECONNABORTED || error.code === 'ETIMEDOUT') {
        return new WhatsAppClientError('WhatsApp send timed out', 504, true);
    }
    const statusCode = error.response?.status ?? 502;
    return new WhatsAppClientError('WhatsApp send failed', statusCode, RETRYABLE_STATUS_CODES.has(statusCode));
};
export class WhatsAppClient {
    httpClient;
    constructor(httpClient) {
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
    async sendTextMessage(input, options) {
        const payload = this.buildPayload(input);
        return this.sendPayload(payload, options, true);
    }
    async sendPayload(payload, options, allowContextRetry) {
        for (let attempt = 0; attempt <= env.whatsapp.maxRetries; attempt += 1) {
            try {
                const response = await this.httpClient.post(`/${env.whatsapp.phoneNumberId}/messages`, payload);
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
            }
            catch (error) {
                const clientError = toClientError(error);
                if (allowContextRetry &&
                    payload.context &&
                    clientError.statusCode >= 400 &&
                    clientError.statusCode < 500 &&
                    clientError.statusCode !== 401 &&
                    clientError.statusCode !== 403) {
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
                if (attempt >= env.whatsapp.maxRetries ||
                    !clientError.retryable ||
                    !isRetryableAxiosError(error)) {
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
    buildPayload(input) {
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
    extractProviderMessageId(responseData) {
        if (typeof responseData === 'object' &&
            responseData !== null &&
            'messages' in responseData &&
            Array.isArray(responseData.messages)) {
            const [firstMessage] = responseData.messages;
            if (typeof firstMessage === 'object' &&
                firstMessage !== null &&
                'id' in firstMessage &&
                typeof firstMessage.id === 'string') {
                return firstMessage.id;
            }
        }
        return null;
    }
}
//# sourceMappingURL=whatsapp.client.js.map