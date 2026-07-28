export const maskPhoneNumber = (phoneNumber) => {
    const digits = phoneNumber.replace(/\D/g, '');
    if (digits.length <= 6) {
        return '*'.repeat(digits.length);
    }
    return `${digits.slice(0, 2)}${'*'.repeat(Math.max(2, digits.length - 6))}${digits.slice(-4)}`;
};
//# sourceMappingURL=phone-number-mask.js.map