import { createLocationProvider } from '../clients/location-provider.factory.js';
import { env } from '../config/env.js';
import { LocationError } from '../errors/location-error.js';
import { MessageLanguage } from '../types/message.types.js';
import { logger } from '../utils/logger.js';
import { maskPhoneNumber } from '../utils/phone-number-mask.js';
import { conversationContextStore, } from './conversation-context.store.js';
import { ConversationService } from './conversation.service.js';
import { formatLocationNotFound, formatLocationReceived, } from './location-message.templates.js';
import { LocationResolutionService } from './location-resolution.service.js';
import { NearestMandiService } from './nearest-mandi.service.js';
import { WhatsAppMessageService } from './whatsapp-message.service.js';
const DEFAULT_LIMIT = 3;
const isValidCoordinates = (latitude, longitude) => Number.isFinite(latitude) &&
    Number.isFinite(longitude) &&
    latitude >= -90 &&
    latitude <= 90 &&
    longitude >= -180 &&
    longitude <= 180;
const toCandidate = (resolved, fallbackMarket) => ({
    market: fallbackMarket,
    city: resolved.city,
    district: resolved.district,
    state: resolved.state,
    latitude: resolved.latitude,
    longitude: resolved.longitude,
    displayName: [
        fallbackMarket ?? resolved.city ?? resolved.district,
        resolved.state,
    ]
        .filter(Boolean)
        .join(', '),
    source: 'WHATSAPP_LOCATION',
});
export class WhatsAppLocationMessageService {
    locationProvider;
    nearestMandiService;
    locationResolutionService;
    contextStore;
    conversationService;
    whatsappMessageService;
    constructor(locationProvider = createLocationProvider(), nearestMandiService = new NearestMandiService(), locationResolutionService = new LocationResolutionService(), contextStore = conversationContextStore, conversationService = new ConversationService(), whatsappMessageService = new WhatsAppMessageService()) {
        this.locationProvider = locationProvider;
        this.nearestMandiService = nearestMandiService;
        this.locationResolutionService = locationResolutionService;
        this.contextStore = contextStore;
        this.conversationService = conversationService;
        this.whatsappMessageService = whatsappMessageService;
    }
    async processLocationMessage(message, options) {
        const startedAt = Date.now();
        const maskedSender = maskPhoneNumber(message.from);
        if (!env.location.enabled ||
            !isValidCoordinates(message.latitude, message.longitude)) {
            await this.sendReply(message, formatLocationNotFound(MessageLanguage.HINGLISH), options);
            return;
        }
        try {
            const resolved = await this.locationProvider.reverseGeocode({
                latitude: message.latitude,
                longitude: message.longitude,
            });
            const nearbyMandis = this.nearestMandiService.findNearestMandis({
                latitude: resolved.latitude,
                longitude: resolved.longitude,
            });
            const nearestMarket = nearbyMandis[0]?.market ?? null;
            const candidate = toCandidate(resolved, nearestMarket);
            const catalogueLocation = this.locationResolutionService.resolveTextLocation([
                candidate.market,
                candidate.city,
                candidate.district,
                candidate.state,
            ]
                .filter(Boolean)
                .join(' '));
            const selected = catalogueLocation.selected ?? candidate;
            this.savePreferredLocation(options.contextKey, selected);
            const context = this.contextStore.get(options.contextKey);
            if (context?.commodity) {
                const queryText = `${context.commodity} ${selected.market ?? selected.district ?? selected.state ?? ''} mandi bhav`;
                const conversation = await this.conversationService.respond(queryText, DEFAULT_LIMIT, {
                    requestId: options.requestId,
                    contextKey: options.contextKey,
                    phoneNumber: options.phoneNumber,
                });
                await this.sendReply(message, conversation.replyText, options);
            }
            else {
                await this.sendReply(message, formatLocationReceived(selected, nearbyMandis.map((mandi) => mandi.market), MessageLanguage.HINGLISH), options);
            }
            logger.info('WhatsApp location message processed', {
                requestId: options.requestId,
                messageId: message.messageId,
                maskedSender,
                locationSource: 'WHATSAPP_LOCATION',
                coordinatePresent: true,
                city: selected.city,
                district: selected.district,
                state: selected.state,
                nearestMandiResultCount: nearbyMandis.length,
                processingDurationMs: Date.now() - startedAt,
            });
        }
        catch (error) {
            logger.warn('WhatsApp location message processing failed', {
                requestId: options.requestId,
                messageId: message.messageId,
                maskedSender,
                category: error instanceof LocationError
                    ? error.category
                    : 'LOCATION_PROVIDER_UNAVAILABLE',
            });
            await this.sendReply(message, formatLocationNotFound(MessageLanguage.HINGLISH), options);
        }
    }
    savePreferredLocation(contextKey, location) {
        const preferredLocation = {
            market: location.market,
            city: location.city,
            district: location.district,
            state: location.state,
            latitude: location.latitude,
            longitude: location.longitude,
            source: 'WHATSAPP_LOCATION',
        };
        this.contextStore.upsert(contextKey, (context) => ({
            ...context,
            preferredLocation,
            market: location.market ?? context.market,
            district: location.district ?? context.district,
            state: location.state ?? context.state,
            expectedField: context.expectedField === 'LOCATION' ? null : context.expectedField,
            ambiguityCandidates: [],
        }));
    }
    async sendReply(message, replyText, options) {
        await this.whatsappMessageService.sendTextReply({
            to: message.from,
            replyText,
            incomingMessageId: message.messageId,
        }, { requestId: options.requestId });
    }
}
//# sourceMappingURL=whatsapp-location-message.service.js.map