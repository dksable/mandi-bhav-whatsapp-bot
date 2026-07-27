import { beforeEach, describe, expect, it, vi } from 'vitest';

const mocks = vi.hoisted(() => ({
  axiosPost: vi.fn(),
}));

vi.mock('axios', () => ({
  default: {
    create: vi.fn(() => ({
      post: mocks.axiosPost,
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

const { WhatsAppClient } = await import('../../src/clients/whatsapp.client.js');

describe('WhatsAppClient', () => {
  beforeEach(() => {
    mocks.axiosPost.mockReset();
  });

  it('sends correct text payload', async () => {
    mocks.axiosPost.mockResolvedValueOnce({
      status: 200,
      data: { messages: [{ id: 'wamid.outbound-1' }] },
    });
    const client = new WhatsAppClient();

    const result = await client.sendTextMessage(
      {
        to: '919876543210',
        body: 'Hello',
        contextMessageId: 'wamid.inbound-1',
      },
      { requestId: 'request-1' },
    );

    expect(result.providerMessageId).toBe('wamid.outbound-1');
    expect(mocks.axiosPost).toHaveBeenCalledWith('/1234567890/messages', {
      messaging_product: 'whatsapp',
      recipient_type: 'individual',
      to: '919876543210',
      type: 'text',
      text: {
        preview_url: false,
        body: 'Hello',
      },
      context: {
        message_id: 'wamid.inbound-1',
      },
    });
  });

  it('retries HTTP 429', async () => {
    mocks.axiosPost
      .mockRejectedValueOnce({
        isAxiosError: true,
        response: { status: 429 },
      })
      .mockResolvedValueOnce({
        status: 200,
        data: { messages: [{ id: 'wamid.outbound-2' }] },
      });
    const client = new WhatsAppClient();

    await client.sendTextMessage(
      { to: '919876543210', body: 'Hello' },
      { requestId: 'request-1' },
    );

    expect(mocks.axiosPost).toHaveBeenCalledTimes(2);
  });

  it('retries HTTP 500 and respects retry limit', async () => {
    mocks.axiosPost.mockRejectedValue({
      isAxiosError: true,
      response: { status: 500 },
    });
    const client = new WhatsAppClient();

    await expect(
      client.sendTextMessage(
        { to: '919876543210', body: 'Hello' },
        { requestId: 'request-1' },
      ),
    ).rejects.toThrow('WhatsApp send failed');

    expect(mocks.axiosPost).toHaveBeenCalledTimes(3);
  });

  it('does not retry HTTP 401', async () => {
    mocks.axiosPost.mockRejectedValue({
      isAxiosError: true,
      response: { status: 401 },
    });
    const client = new WhatsAppClient();

    await expect(
      client.sendTextMessage(
        { to: '919876543210', body: 'Hello' },
        { requestId: 'request-1' },
      ),
    ).rejects.toThrow('WhatsApp send failed');

    expect(mocks.axiosPost).toHaveBeenCalledTimes(1);
  });

  it('retries context failure once without context for safe 400', async () => {
    mocks.axiosPost
      .mockRejectedValueOnce({
        isAxiosError: true,
        response: { status: 400 },
      })
      .mockResolvedValueOnce({
        status: 200,
        data: { messages: [{ id: 'wamid.outbound-3' }] },
      });
    const client = new WhatsAppClient();

    await client.sendTextMessage(
      {
        to: '919876543210',
        body: 'Hello',
        contextMessageId: 'wamid.inbound-1',
      },
      { requestId: 'request-1' },
    );

    expect(mocks.axiosPost).toHaveBeenCalledTimes(2);
    expect(mocks.axiosPost.mock.calls[1]?.[1]).not.toHaveProperty('context');
  });
});
