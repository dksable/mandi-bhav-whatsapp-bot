import { Router } from 'express';
import { getDistrictMandiPrices, getLatestMandiPrices, getMandiPrices, getMarketMandiPrices, searchMandiCommodity, } from '../controllers/mandi.controller.js';
export const mandiRouter = Router();
export const mandiGovRouter = Router();
mandiRouter.get('/', getMandiPrices);
mandiGovRouter.get('/latest', getLatestMandiPrices);
mandiGovRouter.get('/search', searchMandiCommodity);
mandiGovRouter.get('/market', getMarketMandiPrices);
mandiGovRouter.get('/district', getDistrictMandiPrices);
//# sourceMappingURL=mandi.routes.js.map