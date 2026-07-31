import request from 'supertest';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { z } from 'zod';

const mocks = vi.hoisted(() => ({
  axiosGet: vi.fn(),
}));

vi.mock('axios', () => ({
  default: {
    create: vi.fn(() => ({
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
const { clearMandiPriceCache } =
  await import('../../src/services/mandi.service.js');

const responseSchema = z.object({
  success: z.boolean(),
  message: z.string(),
  data: z.object({
    status: z.string(),
    language: z.string(),
    intent: z.string(),
    replyText: z.string(),
    prices: z.array(z.unknown()),
  }),
  meta: z.object({
    requestId: z.string(),
    generatedAt: z.string(),
  }),
});

const errorSchema = z.object({
  success: z.boolean(),
  message: z.string(),
  errors: z.array(z.object({ field: z.string() })).optional(),
});

const parseBody = (text: string): unknown => JSON.parse(text) as unknown;

const wheatRecord = {
  State: 'Madhya Pradesh',
  District: 'Indore',
  Market: 'Indore',
  Commodity: 'Wheat',
  Variety: 'Lokwan',
  Arrival_Date: '28/07/2026',
  Min_Price: '2350',
  Max_Price: '2520',
  Modal_Price: '2440',
};

describe('conversation API', () => {
  beforeEach(() => {
    clearMandiPriceCache();
    mocks.axiosGet.mockReset();
  });

  it('handles valid Hindi request', async () => {
    mocks.axiosGet.mockResolvedValueOnce({
      status: 200,
      data: { records: [wheatRecord] },
    });

    const response = await request(createApp())
      .post('/api/v1/conversation/respond')
      .send({ message: 'इंदौर मंडी में गेहूं का भाव', limit: 3 })
      .expect(200);
    const body = responseSchema.parse(parseBody(response.text));

    expect(body.data.language).toBe('HINDI');
    expect(body.data.replyText).toContain('गेहूं का मंडी भाव');
    expect(body.data.replyText).toContain('मुख्य भाव');
  });

  it('handles valid Hinglish request', async () => {
    mocks.axiosGet.mockResolvedValueOnce({
      status: 200,
      data: { records: [wheatRecord] },
    });

    const response = await request(createApp())
      .post('/api/v1/conversation/respond')
      .send({ message: 'Indore mandi me gehu ka bhav', limit: 3 })
      .expect(200);
    const body = responseSchema.parse(parseBody(response.text));

    expect(body.data.status).toBe('DATA_FOUND');
    expect(body.data.replyText).toContain('Gehu ka Mandi Bhav');
    expect(body.data.replyText).toContain('Modal Price');
  });

  it('handles valid English request', async () => {
    mocks.axiosGet.mockResolvedValueOnce({
      status: 200,
      data: { records: [wheatRecord] },
    });

    const response = await request(createApp())
      .post('/api/v1/conversation/respond')
      .send({ message: 'Wheat price in Indore mandi', limit: 3 })
      .expect(200);
    const body = responseSchema.parse(parseBody(response.text));

    expect(body.data.language).toBe('ENGLISH');
    expect(body.data.replyText).toContain('Wheat Mandi Price');
  });

  it('handles greeting without government API call', async () => {
    const response = await request(createApp())
      .post('/api/v1/conversation/respond')
      .send({ message: 'Namaste' })
      .expect(200);
    const body = responseSchema.parse(parseBody(response.text));

    expect(body.data.status).toBe('GUIDANCE');
    expect(mocks.axiosGet).not.toHaveBeenCalled();
  });

  it('handles help without government API call', async () => {
    const response = await request(createApp())
      .post('/api/v1/conversation/respond')
      .send({ message: 'help' })
      .expect(200);
    const body = responseSchema.parse(parseBody(response.text));

    expect(body.data.status).toBe('GUIDANCE');
    expect(body.data.replyText).toContain('How to check mandi prices');
    expect(mocks.axiosGet).not.toHaveBeenCalled();
  });

  it('handles missing fields without government API call', async () => {
    const response = await request(createApp())
      .post('/api/v1/conversation/respond')
      .send({ message: 'Gehu ka bhav' })
      .expect(200);
    const body = responseSchema.parse(parseBody(response.text));

    expect(body.data.status).toBe('NEEDS_CLARIFICATION');
    expect(mocks.axiosGet).not.toHaveBeenCalled();
  });

  it('handles no data', async () => {
    mocks.axiosGet.mockResolvedValueOnce({
      status: 200,
      data: { records: [] },
    });

    const response = await request(createApp())
      .post('/api/v1/conversation/respond')
      .send({ message: 'Wheat price in Indore mandi', limit: 3 })
      .expect(200);
    const body = responseSchema.parse(parseBody(response.text));

    expect(body.data.status).toBe('NO_DATA');
    expect(body.data.replyText).toContain('No mandi-price record');
  });

  it('handles multiple results', async () => {
    mocks.axiosGet.mockResolvedValueOnce({
      status: 200,
      data: {
        records: [
          wheatRecord,
          { ...wheatRecord, Market: 'Sanwer', Variety: 'Mill Quality' },
        ],
      },
    });

    const response = await request(createApp())
      .post('/api/v1/conversation/respond')
      .send({ message: 'Ujjain mandi me gehu ka bhav', limit: 3 })
      .expect(200);
    const body = responseSchema.parse(parseBody(response.text));

    expect(body.data.status).toBe('MULTIPLE_RESULTS');
    expect(body.data.replyText).toContain('*1. Indore Mandi*');
  });

  it('rejects invalid request body', async () => {
    const response = await request(createApp())
      .post('/api/v1/conversation/respond')
      .send({ message: '' })
      .expect(400);
    const body = errorSchema.parse(parseBody(response.text));

    expect(body.message).toBe('Invalid message');
  });

  it('rejects message over maximum length', async () => {
    const response = await request(createApp())
      .post('/api/v1/conversation/respond')
      .send({ message: 'a'.repeat(301) })
      .expect(400);
    const body = errorSchema.parse(parseBody(response.text));

    expect(body.message).toBe('Invalid message');
  });

  it('formats government timeout safely', async () => {
    mocks.axiosGet.mockRejectedValue({
      isAxiosError: true,
      code: 'ECONNABORTED',
    });

    const response = await request(createApp())
      .post('/api/v1/conversation/respond')
      .send({ message: 'Wheat price in Indore mandi' })
      .expect(200);
    const body = responseSchema.parse(parseBody(response.text));

    expect(body.data.status).toBe('EXTERNAL_SERVICE_ERROR');
    expect(body.data.replyText).toContain('taking too long');
  });

  it('formats government failure safely', async () => {
    mocks.axiosGet.mockRejectedValue({
      isAxiosError: true,
      response: { status: 503 },
    });

    const response = await request(createApp())
      .post('/api/v1/conversation/respond')
      .send({ message: 'Wheat price in Indore mandi' })
      .expect(200);
    const body = responseSchema.parse(parseBody(response.text));

    expect(body.data.status).toBe('EXTERNAL_SERVICE_ERROR');
    expect(body.data.replyText).not.toContain('Axios');
  });
});
