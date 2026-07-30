import { Router } from 'express';
import { extractEntities, matchCommodity, } from '../controllers/smart-search.controller.js';
export const smartSearchRouter = Router();
smartSearchRouter.post('/commodity', matchCommodity);
smartSearchRouter.post('/extract', extractEntities);
//# sourceMappingURL=smart-search.routes.js.map