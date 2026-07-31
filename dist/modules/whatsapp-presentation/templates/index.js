import { MessageLanguage } from '../../../types/message.types.js';
import { englishPresentationTemplates } from './english.templates.js';
import { hindiPresentationTemplates } from './hindi.templates.js';
import { hinglishPresentationTemplates } from './hinglish.templates.js';
export const getPresentationTemplates = (language) => {
    if (language === MessageLanguage.HINDI) {
        return hindiPresentationTemplates;
    }
    if (language === MessageLanguage.ENGLISH) {
        return englishPresentationTemplates;
    }
    return hinglishPresentationTemplates;
};
//# sourceMappingURL=index.js.map