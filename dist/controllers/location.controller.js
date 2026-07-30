import { AppError } from '../errors/app-error.js';
import { locationResolveBodySchema } from '../schemas/location.schema.js';
import { LocationService } from '../services/location.service.js';
import { successResponse } from '../utils/response.js';
const locationService = new LocationService();
export const resolveLocation = async (req, res, next) => {
    try {
        const parsedBody = locationResolveBodySchema.safeParse(req.body);
        if (!parsedBody.success) {
            throw new AppError('Invalid location coordinates', 400, parsedBody.error.issues.map((issue) => ({
                field: issue.path.join('.') || 'body',
                message: issue.message,
            })));
        }
        const result = await locationService.resolveCoordinates(parsedBody.data);
        successResponse(res, 'Location resolved successfully', result);
    }
    catch (error) {
        next(error);
    }
};
//# sourceMappingURL=location.controller.js.map