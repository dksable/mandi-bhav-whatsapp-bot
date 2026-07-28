import { englishTemplates } from './english.templates.js';
import { hindiTemplates } from './hindi.templates.js';
import { hinglishTemplates } from './hinglish.templates.js';
import { MessageLanguage } from '../types/message.types.js';
export const getTemplates = (language) => {
    if (language === MessageLanguage.HINDI) {
        return hindiTemplates;
    }
    if (language === MessageLanguage.HINGLISH) {
        return hinglishTemplates;
    }
    return englishTemplates;
};
//# sourceMappingURL=index.js.map