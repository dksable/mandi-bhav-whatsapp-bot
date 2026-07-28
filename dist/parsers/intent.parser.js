import { GREETING_KEYWORDS, HELP_KEYWORDS, MANDI_PRICE_KEYWORDS, } from '../data/intent-keywords.js';
import { MessageIntent } from '../types/message.types.js';
const findKeyword = (text, keywords) => {
    const sortedKeywords = [...keywords].sort((left, right) => right.length - left.length);
    for (const keyword of sortedKeywords) {
        const escapedKeyword = keyword.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        const pattern = new RegExp(`(^|\\s)${escapedKeyword}(?=\\s|$)`, 'u');
        if (pattern.test(text)) {
            return keyword;
        }
    }
    return null;
};
export const detectIntent = (normalisedMessage) => {
    const mandiKeyword = findKeyword(normalisedMessage, MANDI_PRICE_KEYWORDS);
    if (mandiKeyword !== null) {
        return {
            intent: MessageIntent.MANDI_PRICE,
            matchedTerm: mandiKeyword,
            exact: true,
        };
    }
    const helpKeyword = findKeyword(normalisedMessage, HELP_KEYWORDS);
    if (helpKeyword !== null) {
        return {
            intent: MessageIntent.HELP,
            matchedTerm: helpKeyword,
            exact: true,
        };
    }
    const greetingKeyword = findKeyword(normalisedMessage, GREETING_KEYWORDS);
    if (greetingKeyword !== null) {
        return {
            intent: MessageIntent.GREETING,
            matchedTerm: greetingKeyword,
            exact: true,
        };
    }
    return {
        intent: MessageIntent.UNKNOWN,
        matchedTerm: null,
        exact: false,
    };
};
//# sourceMappingURL=intent.parser.js.map