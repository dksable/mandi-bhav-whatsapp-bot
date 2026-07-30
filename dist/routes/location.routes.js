import { Router } from 'express';
import { resolveLocation } from '../controllers/location.controller.js';
export const locationRouter = Router();
locationRouter.post('/resolve', resolveLocation);
//# sourceMappingURL=location.routes.js.map