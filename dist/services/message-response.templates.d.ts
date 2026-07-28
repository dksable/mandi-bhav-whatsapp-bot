import { MessageLanguage, type MissingField } from '../types/message.types.js';
type Template = {
    message: string;
    suggestion: string;
    examples: string[];
};
export declare const getGreetingTemplate: (language: MessageLanguage) => Template;
export declare const getHelpTemplate: (language: MessageLanguage) => Template;
export declare const getUnsupportedTemplate: (language: MessageLanguage) => Template;
export declare const getMissingFieldsTemplate: (language: MessageLanguage, missingFields: MissingField[]) => Template;
export declare const getDataFoundMessage: (language: MessageLanguage) => string;
export declare const getNoDataMessage: (language: MessageLanguage) => string;
export declare const getExternalDataUnavailableMessage: (language: MessageLanguage) => string;
export {};
