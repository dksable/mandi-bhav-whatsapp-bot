import { describe, expect, it } from 'vitest';
import { mapDataGovRecordToMandiPrice } from '../../src/mappers/mandi.mapper.js';

describe('mapDataGovRecordToMandiPrice', () => {
  it('converts valid price strings to numbers', () => {
    const result = mapDataGovRecordToMandiPrice({
      state: 'Madhya Pradesh',
      district: 'Indore',
      market: 'Indore',
      commodity: 'Wheat',
      variety: 'Lokwan',
      grade: 'FAQ',
      arrival_date: '27/07/2026',
      min_price: '2,350',
      max_price: '2520',
      modal_price: '2440',
    });

    expect(result).toMatchObject({
      minimumPrice: 2350,
      maximumPrice: 2520,
      modalPrice: 2440,
      unit: 'INR_PER_QUINTAL',
      source: 'DATA_GOV_IN',
    });
  });

  it('converts blank variety to null', () => {
    const result = mapDataGovRecordToMandiPrice({
      state: 'Maharashtra',
      district: 'Pune',
      market: 'Pune',
      commodity: 'Onion',
      variety: ' ',
      grade: '',
      arrival_date: '27-07-2026',
      min_price: '1000',
      max_price: '1500',
      modal_price: '1200',
    });

    expect(result?.variety).toBeNull();
    expect(result?.grade).toBeNull();
  });

  it('handles alternate field casing', () => {
    const result = mapDataGovRecordToMandiPrice({
      State: 'Madhya Pradesh',
      District: 'Indore',
      Market: 'Indore',
      Commodity: 'Soyabean',
      Variety: 'Yellow',
      Grade: 'FAQ',
      Arrival_Date: '2026-07-27',
      Min_Price: '4000',
      Max_Price: '4500',
      Modal_Price: '4250',
    });

    expect(result?.commodity).toBe('Soyabean');
    expect(result?.arrivalDate).toBe('2026-07-27');
  });

  it('skips completely invalid price records', () => {
    const result = mapDataGovRecordToMandiPrice({
      state: 'Madhya Pradesh',
      district: 'Indore',
      market: 'Indore',
      commodity: 'Wheat',
      arrival_date: '27/07/2026',
      min_price: 'bad',
      max_price: 'bad',
      modal_price: 'bad',
    });

    expect(result).toBeNull();
  });

  it('does not invent missing values', () => {
    const result = mapDataGovRecordToMandiPrice({
      state: 'Madhya Pradesh',
      market: 'Indore',
      commodity: 'Wheat',
      arrival_date: '27/07/2026',
      min_price: '2350',
      max_price: '2520',
      modal_price: '2440',
    });

    expect(result).toBeNull();
  });
});
