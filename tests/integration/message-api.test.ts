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

const parseBodySchema = z.object({
  success: z.boolean(),
  message: z.string(),
  data: z.object({
    intent: z.string(),
    language: z.string(),
    commodity: z.string().nullable(),
    market: z.string().nullable(),
    missingFields: z.array(z.string()),
  }),
});

const searchBodySchema = z.object({
  success: z.boolean(),
  message: z.string(),
  data: z.record(z.string(), z.unknown()),
  meta: z.record(z.string(), z.unknown()).optional(),
});

const errorBodySchema = z.object({
  success: z.boolean(),
  message: z.string(),
  errors: z.array(z.object({ field: z.string() })).optional(),
});

const parseBody = (text: string): unknown => JSON.parse(text) as unknown;

describe('message API', () => {
  beforeEach(() => {
    clearMandiPriceCache();
    mocks.axiosGet.mockReset();
  });

  it('parses valid Hindi query', async () => {
    const response = await request(createApp())
      .post('/api/v1/messages/parse')
      .send({ message: 'इंदौर मंडी में गेहूं का भाव' })
      .expect(200);
    const body = parseBodySchema.parse(parseBody(response.text));

    expect(body.data.language).toBe('HINDI');
    expect(body.data.commodity).toBe('Wheat');
    expect(body.data.market).toBe('Indore');
  });

  it('parses valid Hinglish query', async () => {
    const response = await request(createApp())
      .post('/api/v1/messages/parse')
      .send({ message: 'Indore mandi me gehu ka bhav' })
      .expect(200);
    const body = parseBodySchema.parse(parseBody(response.text));

    expect(body.data.language).toBe('HINGLISH');
    expect(body.data.commodity).toBe('Wheat');
  });

  it('parses valid English query', async () => {
    const response = await request(createApp())
      .post('/api/v1/messages/parse')
      .send({ message: 'Wheat price in Indore mandi' })
      .expect(200);
    const body = parseBodySchema.parse(parseBody(response.text));

    expect(body.data.language).toBe('ENGLISH');
    expect(body.data.market).toBe('Indore');
  });

  it('handles greeting without calling government API', async () => {
    const response = await request(createApp())
      .post('/api/v1/messages/search')
      .send({ message: 'Namaste' })
      .expect(200);
    const body = searchBodySchema.parse(parseBody(response.text));

    expect(body.data.status).toBe('GUIDANCE');
    expect(mocks.axiosGet).not.toHaveBeenCalled();
  });

  it('handles help without calling government API', async () => {
    const response = await request(createApp())
      .post('/api/v1/messages/search')
      .send({ message: 'help' })
      .expect(200);
    const body = searchBodySchema.parse(parseBody(response.text));

    expect(body.data.status).toBe('GUIDANCE');
    expect(mocks.axiosGet).not.toHaveBeenCalled();
  });

  it('handles unsupported intent without calling government API', async () => {
    const response = await request(createApp())
      .post('/api/v1/messages/search')
      .send({ message: 'Kal barish hogi kya?' })
      .expect(200);
    const body = searchBodySchema.parse(parseBody(response.text));

    expect(body.data.status).toBe('UNSUPPORTED_INTENT');
    expect(mocks.axiosGet).not.toHaveBeenCalled();
  });

  it('rejects invalid empty message', async () => {
    const response = await request(createApp())
      .post('/api/v1/messages/parse')
      .send({ message: ' ' })
      .expect(400);
    const body = errorBodySchema.parse(parseBody(response.text));

    expect(body.message).toBe('Invalid message');
  });

  it('rejects message over maximum length', async () => {
    const response = await request(createApp())
      .post('/api/v1/messages/parse')
      .send({ message: 'a'.repeat(301) })
      .expect(400);
    const body = errorBodySchema.parse(parseBody(response.text));

    expect(body.message).toBe('Invalid message');
  });

  it('complete query calls mandi service', async () => {
    mocks.axiosGet.mockResolvedValueOnce({
      status: 200,
      data: {
        records: [
          {
            State: 'Madhya Pradesh',
            District: 'Indore',
            Market: 'Indore',
            Commodity: 'Wheat',
            Arrival_Date: '27/07/2026',
            Min_Price: '2350',
            Max_Price: '2520',
            Modal_Price: '2440',
          },
        ],
      },
    });

    const response = await request(createApp())
      .post('/api/v1/messages/search')
      .send({ message: 'Indore mandi me gehu ka bhav', limit: 10 })
      .expect(200);
    const body = searchBodySchema.parse(parseBody(response.text));

    expect(body.data.count).toBe(1);
    expect(mocks.axiosGet).toHaveBeenCalledTimes(1);
  });

  it('missing commodity does not call mandi service', async () => {
    const response = await request(createApp())
      .post('/api/v1/messages/search')
      .send({ message: 'Indore mandi ka bhav' })
      .expect(200);
    const body = searchBodySchema.parse(parseBody(response.text));

    expect(body.data.status).toBe('NEEDS_CLARIFICATION');
    expect(mocks.axiosGet).not.toHaveBeenCalled();
  });

  it('missing location does not call mandi service', async () => {
    const response = await request(createApp())
      .post('/api/v1/messages/search')
      .send({ message: 'Gehu ka bhav' })
      .expect(200);
    const body = searchBodySchema.parse(parseBody(response.text));

    expect(body.data.status).toBe('NEEDS_CLARIFICATION');
    expect(mocks.axiosGet).not.toHaveBeenCalled();
  });

  it('complete query returns empty result when government data is empty', async () => {
    mocks.axiosGet.mockResolvedValueOnce({
      status: 200,
      data: { records: [] },
    });

    const response = await request(createApp())
      .post('/api/v1/messages/search')
      .send({ message: 'Wheat price in Indore mandi', limit: 10 })
      .expect(200);
    const body = searchBodySchema.parse(parseBody(response.text));

    expect(body.data.count).toBe(0);
  });

  it('government API failure returns controlled response', async () => {
    mocks.axiosGet.mockRejectedValue({
      isAxiosError: true,
      response: { status: 503 },
    });

    const response = await request(createApp())
      .post('/api/v1/messages/search')
      .send({ message: 'Wheat price in Indore mandi', limit: 10 })
      .expect(503);
    const body = errorBodySchema.parse(parseBody(response.text));

    expect(body.message).toBe('Mandi data service is temporarily unavailable');
  });
});
