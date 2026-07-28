import { MessageLanguage } from '../types/message.types.js';
const examples = {
    [MessageLanguage.HINDI]: [
        'इंदौर मंडी में गेहूं का भाव',
        'जयपुर मंडी सरसों भाव',
        'नासिक में प्याज का भाव',
    ],
    [MessageLanguage.HINGLISH]: [
        'Indore mandi gehu ka bhav',
        'Aaj ka pyaz bhav Nashik',
        'Soyabean price in Ujjain mandi',
    ],
    [MessageLanguage.ENGLISH]: [
        'Wheat price in Indore mandi',
        'Onion price in Lasalgaon market',
        'Mustard rate in Jaipur mandi',
    ],
    [MessageLanguage.UNKNOWN]: [
        'Wheat price in Indore mandi',
        'Indore mandi gehu ka bhav',
        'इंदौर मंडी में गेहूं का भाव',
    ],
};
const fallbackLanguage = (language) => language === MessageLanguage.UNKNOWN ? MessageLanguage.ENGLISH : language;
export const getGreetingTemplate = (language) => {
    const templates = {
        [MessageLanguage.HINDI]: {
            message: 'नमस्ते! मंडी भाव देखने के लिए फसल और मंडी का नाम लिखें।',
            suggestion: 'उदाहरण: इंदौर मंडी में गेहूं का भाव',
            examples: examples[MessageLanguage.HINDI],
        },
        [MessageLanguage.HINGLISH]: {
            message: 'Namaste! Mandi bhav dekhne ke liye fasal aur mandi ka naam likhein.',
            suggestion: 'Example: Indore mandi gehu ka bhav',
            examples: examples[MessageLanguage.HINGLISH],
        },
        [MessageLanguage.ENGLISH]: {
            message: 'Hello! Enter the commodity and mandi name to check mandi prices.',
            suggestion: 'Example: Wheat price in Indore mandi',
            examples: examples[MessageLanguage.ENGLISH],
        },
        [MessageLanguage.UNKNOWN]: {
            message: 'Enter the commodity and mandi name to check mandi prices.',
            suggestion: 'Example: Wheat price in Indore mandi',
            examples: examples[MessageLanguage.UNKNOWN],
        },
    };
    return templates[fallbackLanguage(language)];
};
export const getHelpTemplate = (language) => {
    const templates = {
        [MessageLanguage.HINDI]: {
            message: 'फसल और मंडी का नाम लिखें।',
            suggestion: 'उदाहरण: इंदौर मंडी में गेहूं का भाव',
            examples: examples[MessageLanguage.HINDI],
        },
        [MessageLanguage.HINGLISH]: {
            message: 'Fasal aur mandi ka naam likhein.',
            suggestion: 'Example: Indore mandi me gehu ka bhav',
            examples: examples[MessageLanguage.HINGLISH],
        },
        [MessageLanguage.ENGLISH]: {
            message: 'Enter the commodity and mandi name.',
            suggestion: 'Example: Wheat price in Indore mandi',
            examples: examples[MessageLanguage.ENGLISH],
        },
        [MessageLanguage.UNKNOWN]: {
            message: 'Enter the commodity and mandi name.',
            suggestion: 'Example: Wheat price in Indore mandi',
            examples: examples[MessageLanguage.UNKNOWN],
        },
    };
    return templates[fallbackLanguage(language)];
};
export const getUnsupportedTemplate = (language) => {
    const templates = {
        [MessageLanguage.HINDI]: {
            message: 'अभी मैं केवल मंडी भाव बता सकता हूं',
            suggestion: 'उदाहरण: इंदौर मंडी में गेहूं का भाव',
            examples: examples[MessageLanguage.HINDI],
        },
        [MessageLanguage.HINGLISH]: {
            message: 'Abhi main sirf mandi bhav bata sakta hoon',
            suggestion: 'Example: Indore mandi gehu ka bhav',
            examples: examples[MessageLanguage.HINGLISH],
        },
        [MessageLanguage.ENGLISH]: {
            message: 'Currently I can only provide mandi prices',
            suggestion: 'Example: Wheat price in Indore mandi',
            examples: examples[MessageLanguage.ENGLISH],
        },
        [MessageLanguage.UNKNOWN]: {
            message: 'Currently I can only provide mandi prices',
            suggestion: 'Example: Wheat price in Indore mandi',
            examples: examples[MessageLanguage.UNKNOWN],
        },
    };
    return templates[fallbackLanguage(language)];
};
export const getMissingFieldsTemplate = (language, missingFields) => {
    const missingCommodity = missingFields.includes('COMMODITY');
    const missingLocation = missingFields.includes('LOCATION');
    if (fallbackLanguage(language) === MessageLanguage.HINDI) {
        return {
            message: missingCommodity && missingLocation
                ? 'कृपया फसल और मंडी का नाम बताएं'
                : missingCommodity
                    ? 'कृपया फसल का नाम बताएं'
                    : 'कृपया मंडी या शहर का नाम बताएं',
            suggestion: 'उदाहरण: इंदौर मंडी गेहूं का भाव',
            examples: examples[MessageLanguage.HINDI],
        };
    }
    if (fallbackLanguage(language) === MessageLanguage.HINGLISH) {
        return {
            message: missingCommodity && missingLocation
                ? 'Kripya fasal aur mandi ka naam batayein'
                : missingCommodity
                    ? 'Kripya fasal ka naam bhi batayein'
                    : 'Kripya mandi ya shehar ka naam batayein',
            suggestion: 'Example: Indore mandi gehu ka bhav',
            examples: examples[MessageLanguage.HINGLISH],
        };
    }
    return {
        message: missingCommodity && missingLocation
            ? 'Please provide the commodity and mandi name'
            : missingCommodity
                ? 'Please provide the commodity name'
                : 'Please provide the mandi or city name',
        suggestion: 'Example: Wheat price in Indore mandi',
        examples: examples[MessageLanguage.ENGLISH],
    };
};
export const getDataFoundMessage = (language) => {
    if (fallbackLanguage(language) === MessageLanguage.HINDI) {
        return 'मंडी भाव मिल गया';
    }
    if (fallbackLanguage(language) === MessageLanguage.HINGLISH) {
        return 'Mandi bhav mil gaya';
    }
    return 'Mandi prices fetched successfully';
};
export const getNoDataMessage = (language) => {
    if (fallbackLanguage(language) === MessageLanguage.HINDI) {
        return 'दिए गए विवरण के लिए मंडी भाव नहीं मिला';
    }
    if (fallbackLanguage(language) === MessageLanguage.HINGLISH) {
        return 'Diye gaye filters ke liye mandi bhav nahi mila';
    }
    return 'No mandi price data found for the provided filters';
};
export const getExternalDataUnavailableMessage = (language) => {
    if (fallbackLanguage(language) === MessageLanguage.HINDI) {
        return 'मंडी डेटा सेवा अभी उपलब्ध नहीं है';
    }
    if (fallbackLanguage(language) === MessageLanguage.HINGLISH) {
        return 'Mandi data service abhi available nahi hai';
    }
    return 'Mandi data service is temporarily unavailable';
};
//# sourceMappingURL=message-response.templates.js.map