import type { MessageIntent, MessageLanguage, MissingField } from './message.types.js';
export type LocationAliasType = 'MARKET' | 'CITY' | 'DISTRICT' | 'STATE';
export type LocationAlias = {
    canonicalName: string;
    type: LocationAliasType;
    state: string | null;
    district: string | null;
    latitude: number | null;
    longitude: number | null;
    aliases: string[];
};
export type ResolvedLocationCandidate = {
    market: string | null;
    city: string | null;
    district: string | null;
    state: string | null;
    latitude: number | null;
    longitude: number | null;
    displayName: string;
    source: 'TEXT_MESSAGE' | 'WHATSAPP_LOCATION' | 'CONVERSATION_CONTEXT';
};
export type LocationResolution = {
    status: 'RESOLVED' | 'AMBIGUOUS' | 'NOT_FOUND';
    selected: ResolvedLocationCandidate | null;
    candidates: ResolvedLocationCandidate[];
};
export type PreferredLocation = {
    market: string | null;
    city: string | null;
    district: string | null;
    state: string | null;
    latitude: number | null;
    longitude: number | null;
    source: 'TEXT_MESSAGE' | 'WHATSAPP_LOCATION' | 'CONVERSATION_CONTEXT';
};
export type ConversationContext = {
    expectedField: MissingField | null;
    commodity: string | null;
    market: string | null;
    district: string | null;
    state: string | null;
    preferredLocation: PreferredLocation | null;
    ambiguityCandidates: ResolvedLocationCandidate[];
    lastIntent: MessageIntent | null;
    language: MessageLanguage;
    updatedAt: number;
    expiresAt: number;
};
export type IncomingWhatsAppLocationMessage = {
    messageId: string;
    from: string;
    timestamp: string;
    type: 'location';
    latitude: number;
    longitude: number;
    name: string | null;
    address: string | null;
    phoneNumberId: string | null;
};
export type ResolvedLocation = {
    city: string | null;
    district: string | null;
    state: string | null;
    country: string | null;
    displayName: string | null;
    latitude: number;
    longitude: number;
    provider: string;
};
export type LocationProvider = {
    reverseGeocode(input: {
        latitude: number;
        longitude: number;
    }): Promise<ResolvedLocation>;
};
export type NearbyMandi = {
    market: string;
    district: string;
    state: string;
    latitude: number;
    longitude: number;
    distanceKm: number;
};
