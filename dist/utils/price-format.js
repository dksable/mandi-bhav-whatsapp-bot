import { getTemplates } from '../templates/index.js';
const formatter = new Intl.NumberFormat('en-IN', {
    maximumFractionDigits: 2,
});
export const formatPrice = (value, language) => {
    if (value === null || value === undefined || !Number.isFinite(value)) {
        return getTemplates(language).unavailable;
    }
    return `₹${formatter.format(value)}`;
};
export const formatPriceWithUnit = (value, language) => `${formatPrice(value, language)} ${getTemplates(language).unit}`;
//# sourceMappingURL=price-format.js.map