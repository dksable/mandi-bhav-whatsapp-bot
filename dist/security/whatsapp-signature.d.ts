export declare const createWhatsAppSignature: (rawBody: Buffer, appSecret: string) => string;
export declare const verifyWhatsAppSignature: (rawBody: Buffer, receivedSignature: string | undefined, appSecret: string) => boolean;
export declare const timingSafeEqualStrings: (left: string, right: string) => boolean;
