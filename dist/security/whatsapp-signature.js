import crypto from 'node:crypto';
const SIGNATURE_PREFIX = 'sha256=';
export const createWhatsAppSignature = (rawBody, appSecret) => `${SIGNATURE_PREFIX}${crypto
    .createHmac('sha256', appSecret)
    .update(rawBody)
    .digest('hex')}`;
export const verifyWhatsAppSignature = (rawBody, receivedSignature, appSecret) => {
    if (!receivedSignature?.startsWith(SIGNATURE_PREFIX)) {
        return false;
    }
    const expectedSignature = createWhatsAppSignature(rawBody, appSecret);
    const expected = Buffer.from(expectedSignature);
    const received = Buffer.from(receivedSignature);
    if (expected.length !== received.length) {
        return false;
    }
    return crypto.timingSafeEqual(expected, received);
};
export const timingSafeEqualStrings = (left, right) => {
    const leftBuffer = Buffer.from(left);
    const rightBuffer = Buffer.from(right);
    if (leftBuffer.length !== rightBuffer.length) {
        return false;
    }
    return crypto.timingSafeEqual(leftBuffer, rightBuffer);
};
//# sourceMappingURL=whatsapp-signature.js.map