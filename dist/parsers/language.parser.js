import { ENGLISH_INDICATORS, HINGLISH_INDICATORS, } from '../data/language-keywords.js';
import { containsDevanagari } from '../normalisers/text.normaliser.js';
import { MessageLanguage } from '../types/message.types.js';
const countMatches = (text, keywords) => keywords.reduce((count, keyword) => {
    const escapedKeyword = keyword.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const pattern = new RegExp(`(^|\\s)${escapedKeyword}(?=\\s|$)`, 'u');
    return pattern.test(text) ? count + 1 : count;
}, 0);
export const detectLanguage = (normalisedMessage) => {
    const devanagariChars = [...normalisedMessage].filter((char) => containsDevanagari(char)).length;
    const letterChars = [...normalisedMessage].filter((char) => /\p{L}/u.test(char)).length;
    if (letterChars === 0) {
        return MessageLanguage.UNKNOWN;
    }
    const devanagariRatio = devanagariChars / letterChars;
    if (devanagariRatio >= 0.5) {
        return MessageLanguage.HINDI;
    }
    const hinglishScore = countMatches(normalisedMessage, HINGLISH_INDICATORS);
    const englishScore = countMatches(normalisedMessage, ENGLISH_INDICATORS);
    if (devanagariChars > 0 && hinglishScore >= englishScore) {
        return MessageLanguage.HINGLISH;
    }
    if (hinglishScore > englishScore) {
        return MessageLanguage.HINGLISH;
    }
    if (englishScore > 0) {
        return MessageLanguage.ENGLISH;
    }
    return MessageLanguage.UNKNOWN;
};
//# sourceMappingURL=language.parser.js.map