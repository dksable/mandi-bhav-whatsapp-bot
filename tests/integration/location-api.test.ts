import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { z } from 'zod';
import { createApp } from '../../src/app.js';

const successBodySchema = z.object({
  success: z.boolean(),
  message: z.string(),
  data: z.object({
    city: z.string().nullable(),
    district: z.string().nullable(),
    state: z.string().nullable(),
    nearbyMandis: z.array(
      z.object({
        market: z.string(),
        distanceKm: z.number(),
      }),
    ),
  }),
});

const errorBodySchema = z.object({
  success: z.boolean(),
  message: z.string(),
  errors: z.array(z.object({ field: z.string() })).optional(),
});

const parseBody = (text: string): unknown => JSON.parse(text) as unknown;

describe('location API', () => {
  it('resolves coordinates and nearby mandis', async () => {
    const response = await request(createApp())
      .post('/api/v1/location/resolve')
      .send({ latitude: 22.7196, longitude: 75.8577 })
      .expect(200);
    const body = successBodySchema.parse(parseBody(response.text));

    expect(body.success).toBe(true);
    expect(body.data).toMatchObject({
      city: 'Indore',
      district: 'Indore',
      state: 'Madhya Pradesh',
    });
    expect(body.data.nearbyMandis[0]?.market).toBe('Indore');
  });

  it('rejects invalid coordinates', async () => {
    const response = await request(createApp())
      .post('/api/v1/location/resolve')
      .send({ latitude: 120, longitude: 75.8577 })
      .expect(400);
    const body = errorBodySchema.parse(parseBody(response.text));

    expect(body.success).toBe(false);
  });
});
