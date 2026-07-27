import { z } from 'zod';

const optionalTrimmedString = z.preprocess(
  (value) => (typeof value === 'string' ? value.trim() : value),
  z.string().min(1).optional(),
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
    limit: integerQueryParam(1, 100, 20),
    offset: integerQueryParam(0, undefined, 0),
  })
  .strict()
  .superRefine((query, ctx) => {
    if (!query.commodity && !query.market && !query.state && !query.district) {
      ctx.addIssue({
        code: 'custom',
        path: ['query'],
        message: 'Provide commodity, market, state or district',
      });
    }
  });

export type MandiQueryInput = z.infer<typeof mandiQuerySchema>;
