export declare class SearchTextNormalizer {
    normalize(input: string): string;
    cleanForCandidateExtraction(input: string): string;
    phoneticKey(input: string): string;
}
export declare const searchTextNormalizer: SearchTextNormalizer;
