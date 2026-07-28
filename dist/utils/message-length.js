export const DEFAULT_MAX_RECORDS_SHOWN = 3;
export const HARD_MAX_RECORDS_SHOWN = 5;
export const MAX_REPLY_LENGTH = 1500;
export const clampRecordsToShow = (requestedLimit) => Math.max(1, Math.min(requestedLimit, HARD_MAX_RECORDS_SHOWN));
export const enforceReplyLength = (sections, maxLength = MAX_REPLY_LENGTH) => {
    const acceptedSections = [];
    for (const section of sections) {
        const candidate = [...acceptedSections, section].join('\n\n');
        if (candidate.length > maxLength) {
            break;
        }
        acceptedSections.push(section);
    }
    return acceptedSections.join('\n\n');
};
//# sourceMappingURL=message-length.js.map