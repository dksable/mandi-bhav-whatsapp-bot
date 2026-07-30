import compression from 'compression';
import cors from 'cors';
import express from 'express';
import rateLimit from 'express-rate-limit';
import helmet from 'helmet';
import morgan from 'morgan';
import { env } from './config/env.js';
import { errorMiddleware } from './middleware/error.middleware.js';
import { notFoundMiddleware } from './middleware/notFound.middleware.js';
import { requestIdMiddleware } from './middleware/requestId.middleware.js';
import { requestLogger } from './middleware/requestLogger.js';
import { validateSmartSearchDictionaries } from './modules/smart-search/services/smart-search-bootstrap.service.js';
import { router } from './routes/index.js';
export const createApp = () => {
    validateSmartSearchDictionaries();
    const app = express();
    app.use(helmet());
    app.use(cors());
    app.use(compression());
    app.use(express.json({
        limit: '1mb',
        verify: (req, _res, buffer) => {
            req.rawBody = Buffer.from(buffer);
        },
    }));
    app.use(express.urlencoded({ extended: true }));
    app.use(requestIdMiddleware);
    app.use(rateLimit({
        windowMs: 15 * 60 * 1000,
        limit: 100,
        standardHeaders: 'draft-8',
        legacyHeaders: false,
    }));
    app.use(morgan(env.isProduction ? 'combined' : 'dev'));
    app.use(requestLogger);
    app.use(router);
    app.use(notFoundMiddleware);
    app.use(errorMiddleware);
    return app;
};
//# sourceMappingURL=app.js.map