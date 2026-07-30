import type { LocationResolution, ResolvedLocationCandidate } from '../types/location.types.js';
export declare class LocationResolutionService {
    resolveTextLocation(text: string | null): LocationResolution;
    resolveCandidateWithText(candidates: ResolvedLocationCandidate[], text: string): LocationResolution;
}
