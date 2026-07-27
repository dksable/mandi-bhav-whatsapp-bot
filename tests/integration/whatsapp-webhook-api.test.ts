import request from 'supertest';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import textMessage from '../fixtures/whatsapp/text-message.json' with { type: 'json' };
import unknownEvent from '../fixtures/whatsapp/unknown-event.json' with { type: 'json' };
import { createWhatsAppSignature } from '../../src/security/whatsapp-signature.js';

const mocks = vi.hoisted(() => ({
  axiosPost: vi.fn(),
  axiosGet: vi.fn(),
}));

vi.mock('axios', () => ({
  default: {
    create: vi.fn(() => ({
      post: mocks.axiosPost,
      get: mocks.axiosGet,
    })),
    isAxiosError: (error: unknown): boolean =>
      typeof error === 'object' &&
      error !== null &&
      'isAxiosError' in error &&
      error.isAxiosError === true,
  },
  AxiosError: {
    ECONNABORTED: 'ECONNABORTED',
  },
}));

const { createApp } = await import('../../src/app.js');
const { clearProcessedMessageCache } =
  await import('../../src/cache/processed-message.cache.js');
const { clearMandiPriceCache } =
  await import('../../src/services/mandi.service.js');

const signedBody = (body: unknown): { text: string; signature: string } => {
  const text = JSON.stringify(body);
  return {
    text,
    signature: createWhatsAppSignature(Buffer.from(text), 'test-app-secret'),
  };
};

describe('WhatsApp webhook API', () => {
  beforeEach(() => {
    clearProcessedMessageCache();
    clearMandiPriceCache();
    mocks.axiosPost.mockReset();
    mocks.axiosGet.mockReset();
  });

  it('valid verification token returns challenge', async () => {
    const response = await request(createApp())
      .get('/webhooks/whatsapp')
      .query({
        'hub.mode': 'subscribe',
        'hub.verify_token': 'test-verify-token',
        'hub.challenge': '123456',
      })
      .expect(200);

    expect(response.text).toBe('123456');
  });

  it('invalid verification token returns 403 and does not expose token', async () => {
    const response = await request(createApp())
      .get('/webhooks/whatsapp')
      .query({
        'hub.mode': 'subscribe',
        'hub.verify_token': 'wrong-token',
        'hub.challenge': '123456',
      })
      .expect(403);

    expect(response.text).not.toContain('test-verify-token');
  });

  it('missing challenge is rejected', async () => {
    await request(createApp())
      .get('/webhooks/whatsapp')
      .query({
        'hub.mode': 'subscribe',
        'hub.verify_token': 'test-verify-token',
      })
      .expect(400);
  });

  it('valid signed webhook returns HTTP 200 quickly and sends reply', async () => {
    mocks.axiosGet.mockResolvedValueOnce({
      status: 200,
      data: { records: [] },
    });
    mocks.axiosPost.mockResolvedValue({
      status: 200,
      data: { messages: [{ id: 'wamid.sent-1' }] },
    });
    const body = signedBody(textMessage);

    await request(createApp())
      .post('/webhooks/whatsapp')
      .set('Content-Type', 'application/json')
      .set('X-Hub-Signature-256', body.signature)
      .send(body.text)
      .expect(200);

    await vi.waitFor(() => {
      expect(mocks.axiosPost).toHaveBeenCalledTimes(1);
    });
  });

  it('invalid signature returns 401', async () => {
    await request(createApp())
      .post('/webhooks/whatsapp')
      .set('Content-Type', 'application/json')
      .set('X-Hub-Signature-256', 'sha256=bad-signature')
      .send(JSON.stringify(textMessage))
      .expect(401);
  });

  it('unknown valid event returns 200 and sends no reply', async () => {
    const body = signedBody(unknownEvent);

    await request(createApp())
      .post('/webhooks/whatsapp')
      .set('Content-Type', 'application/json')
      .set('X-Hub-Signature-256', body.signature)
      .send(body.text)
      .expect(200);

    await new Promise((resolve) => {
      setTimeout(resolve, 10);
    });
    expect(mocks.axiosPost).not.toHaveBeenCalled();
  });
});
