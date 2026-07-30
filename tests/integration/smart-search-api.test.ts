import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { z } from 'zod';
import { createApp } from '../../src/app.js';

const matchBodySchema = z.object({
  success: z.boolean(),
  message: z.string(),
  data: z.object({
    status: z.string(),
    selected: z
      .object({
        canonicalName: z.string(),
        governmentApiValue: z.string(),
        entityType: z.string(),
        matchType: z.string(),
        matchedAlias: z.string(),
      })
      .nullable(),
    candidates: z.array(z.unknown()),
  }),
});

const extractBodySchema = z.object({
  success: z.boolean(),
  message: z.string(),
  data: z.object({
    commodity: z.object({ governmentApiValue: z.string() }).nullable(),
    market: z.object({ governmentApiValue: z.string() }).nullable(),
    district: z.object({ governmentApiValue: z.string() }).nullable(),
    state: z.object({ governmentApiValue: z.string() }).nullable(),
    ambiguities: z.array(z.unknown()),
  }),
});

const errorBodySchema = z.object({
  success: z.boolean(),
  message: z.string(),
});

const parseBody = (text: string): unknown => JSON.parse(text) as unknown;

describe('smart search API', () => {
  it('matches typo commodity to a canonical government API value', async () => {
    const response = await request(createApp())
      .post('/api/v1/smart-search/commodity')
      .send({ query: 'Onian' })
      .expect(200);
    const body = matchBodySchema.parse(parseBody(response.text));

    expect(body.data.status).toBe('RESOLVED');
    expect(body.data.selected?.canonicalName).toBe('Onion');
    expect(body.data.selected?.governmentApiValue).toBe('Onion');
  });

  it('extracts canonical commodity and location from a noisy farmer query', async () => {
    const response = await request(createApp())
      .post('/api/v1/smart-search/extract')
      .send({ query: 'Indoor mandi me onian ka bhav' })
      .expect(200);
    const body = extractBodySchema.parse(parseBody(response.text));

    expect(body.data.commodity?.governmentApiValue).toBe('Onion');
    expect(body.data.market?.governmentApiValue).toBe('Indore');
  });

  it('returns ambiguity instead of silently choosing low-confidence duplicate aliases', async () => {
    const response = await request(createApp())
      .post('/api/v1/smart-search/commodity')
      .send({ query: 'chana' })
      .expect(200);
    const body = matchBodySchema.parse(parseBody(response.text));

    expect(body.data.status).toBe('AMBIGUOUS');
    expect(body.data.selected).toBeNull();
    expect(body.data.candidates.length).toBeGreaterThan(1);
  });

  it('rejects empty queries', async () => {
    const response = await request(createApp())
      .post('/api/v1/smart-search/commodity')
      .send({ query: '   ' })
      .expect(400);
    const body = errorBodySchema.parse(parseBody(response.text));

    expect(body.message).toBe('Invalid smart search query');
  });
});
