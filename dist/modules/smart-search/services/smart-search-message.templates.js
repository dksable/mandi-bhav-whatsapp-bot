const quote = (value) => `'${value}'`;
export const formatAutoCorrection = (input, match) => `${quote(input)} ko ${quote(match.entity.canonicalName)} samjha gaya.`;
export const formatAmbiguousEntity = (entityType, candidates, _language) => {
    const list = candidates
        .map((candidate, index) => `${index + 1}. ${candidate.entity.canonicalName}`)
        .join('\n');
    return `${entityType.toLowerCase()} ke liye ek se zyada options mile:\n\n${list}\n\nKripya exact option select karein.`;
};
export const formatUnsupportedEntity = (entityType, input) => `${quote(input)} naam ka ${entityType.toLowerCase()} supported list me nahi mila. Kripya doosra naam ya spelling bhejein.`;
export const formatDidYouMean = (candidate) => `Kya aap ${quote(candidate.entity.canonicalName)} kehna chahte hain?\n\n1. Haan\n2. Nahi`;
export const formatInvalidSelection = () => 'Selection samajh nahi aaya. Kripya 1, 2 ya 3 me se ek option bhejein.';
export const formatClarificationExpired = () => 'Clarification expire ho gayi. Kripya apna sawal dobara bhejein.';
//# sourceMappingURL=smart-search-message.templates.js.map