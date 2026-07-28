import { Router } from 'express';
import { getMandiPrices } from '../controllers/mandi.controller.js';
export const mandiRouter = Router();
mandiRouter.get('/', getMandiPrices);
//# sourceMappingURL=mandi.routes.js.map