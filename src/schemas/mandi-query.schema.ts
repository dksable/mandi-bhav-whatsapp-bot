import { z } from 'zod';
import { env } from '../config/env.js';

const optionalTrimmedString = z.preprocess(
  (value) => (typeof value === 'string' ? value.trim() : value),
  z.string().min(1).optional(),
);

const requiredTrimmedString = z.preprocess(
  (value) => (typeof value === 'string' ? value.trim() : value),
  z.string().min(1),
);

const integerQueryParam = (
  min: number,
  max: number | undefined,
  defaultValue: number,
) => {
  const numericSchema =
    max === undefined
      ? z.coerce.number().int().min(min)
      : z.coerce.number().int().min(min).max(max);

  return z.preprocess(
    (value) => (value === undefined ? undefined : value),
    numericSchema.default(defaultValue),
  );
};

export const mandiQuerySchema = z
  .object({
    commodity: optionalTrimmedString,
    market: optionalTrimmedString,
    state: optionalTrimmedString,
    district: optionalTrimmedString,
    variety: optionalTrimmedString,
    grade: optionalTrimmedString,
    limit: integerQueryParam(1, 100, 20),
    offset: integerQueryParam(0, undefined, 0),
  })
  .strict()
  .superRefine((query, ctx) => {
    if (
      !query.commodity &&
      !query.market &&
      !query.state &&
      !query.district &&
      !query.variety &&
      !query.grade
    ) {
      ctx.addIssue({
        code: 'custom',
        path: ['query'],
        message: 'Provide commodity, market, state or district',
      });
    }
  });

export type MandiQueryInput = z.infer<typeof mandiQuerySchema>;

const mandiPaginationQuerySchema = z
  .object({
    limit: integerQueryParam(1, 100, env.dataGov.defaultLimit),
    offset: integerQueryParam(0, undefined, 0),
  })
  .strict();

export const mandiLatestQuerySchema = mandiPaginationQuerySchema;

export const mandiSearchQuerySchema = mandiPaginationQuerySchema
  .extend({
    commodity: requiredTrimmedString,
    state: optionalTrimmedString,
    district: optionalTrimmedString,
    market: optionalTrimmedString,
  })
  .strict();

export const mandiMarketQuerySchema = mandiPaginationQuerySchema
  .extend({
    market: requiredTrimmedString,
    state: optionalTrimmedString,
  })
  .strict();

export const mandiDistrictQuerySchema = mandiPaginationQuerySchema
  .extend({
    district: requiredTrimmedString,
    state: optionalTrimmedString,
  })
  .strict();

export type MandiLatestQueryInput = z.infer<typeof mandiLatestQuerySchema>;
export type MandiSearchQueryInput = z.infer<typeof mandiSearchQuerySchema>;
export type MandiMarketQueryInput = z.infer<typeof mandiMarketQuerySchema>;
export type MandiDistrictQueryInput = z.infer<typeof mandiDistrictQuerySchema>;
