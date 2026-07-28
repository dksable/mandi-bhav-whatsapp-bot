import { MandiService } from './mandi.service.js';
import { env } from '../config/env.js';
import type {
  GovernmentMandiPrice,
  GovernmentMandiPricesResult,
  MandiPrice,
  MandiPricesResult,
  MandiQuery,
} from '../types/mandi.types.js';

type ServiceOptions = {
  requestId: string;
};

type MandiPriceProvider = {
  getMandiPrices(
    query: MandiQuery,
    options: ServiceOptions,
  ): Promise<MandiPricesResult>;
};

const DEFAULT_OFFSET = 0;

const toGovernmentMandiPrice = (price: MandiPrice): GovernmentMandiPrice => ({
  commodity: price.commodity,
  variety: price.variety,
  market: price.market,
  district: price.district,
  state: price.state,
  price: {
    min: price.minimumPrice,
    max: price.maximumPrice,
    modal: price.modalPrice,
  },
  arrivalDate: price.arrivalDate,
  grade: price.grade,
});

const toGovernmentResult = (
  result: MandiPricesResult,
): GovernmentMandiPricesResult => ({
  ...result,
  prices: result.prices.map(toGovernmentMandiPrice),
});

export class MandiGovService {
  public constructor(
    private readonly mandiService: MandiPriceProvider = new MandiService(),
  ) {}

  public async getLatestPrices(
    options: ServiceOptions,
    limit = env.dataGov.defaultLimit,
    offset = DEFAULT_OFFSET,
  ): Promise<GovernmentMandiPricesResult> {
    return this.fetchGovernmentPrices({ limit, offset }, options);
  }

  public async searchCommodity(
    commodity: string,
    state: string | undefined,
    district: string | undefined,
    market: string | undefined,
    options: ServiceOptions,
    limit = env.dataGov.defaultLimit,
    offset = DEFAULT_OFFSET,
  ): Promise<GovernmentMandiPricesResult> {
    return this.fetchGovernmentPrices(
      {
        commodity,
        ...(state !== undefined ? { state } : {}),
        ...(district !== undefined ? { district } : {}),
        ...(market !== undefined ? { market } : {}),
        limit,
        offset,
      },
      options,
    );
  }

  public async getMarketPrices(
    market: string,
    state: string | undefined,
    options: ServiceOptions,
    limit = env.dataGov.defaultLimit,
    offset = DEFAULT_OFFSET,
  ): Promise<GovernmentMandiPricesResult> {
    return this.fetchGovernmentPrices(
      {
        market,
        ...(state !== undefined ? { state } : {}),
        limit,
        offset,
      },
      options,
    );
  }

  public async getDistrictPrices(
    district: string,
    state: string | undefined,
    options: ServiceOptions,
    limit = env.dataGov.defaultLimit,
    offset = DEFAULT_OFFSET,
  ): Promise<GovernmentMandiPricesResult> {
    return this.fetchGovernmentPrices(
      {
        district,
        ...(state !== undefined ? { state } : {}),
        limit,
        offset,
      },
      options,
    );
  }

  private async fetchGovernmentPrices(
    query: MandiQuery,
    options: ServiceOptions,
  ): Promise<GovernmentMandiPricesResult> {
    const result = await this.mandiService.getMandiPrices(query, options);

    return toGovernmentResult(result);
  }
}
