import type { WhatsAppPresentationTemplates } from '../templates/index.js';

const indianCurrencyFormatter = new Intl.NumberFormat('en-IN', {
  maximumFractionDigits: 2,
});

const indianDecimalCurrencyFormatter = new Intl.NumberFormat('en-IN', {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

export const formatWhatsAppPrice = (
  value: number | null | undefined,
): string | null => {
  if (value === null || value === undefined || !Number.isFinite(value)) {
    return null;
  }

  const formatted = Number.isInteger(value)
    ? indianCurrencyFormatter.format(value)
    : indianDecimalCurrencyFormatter.format(value);

  return `₹${formatted}`;
};

export const formatWhatsAppPriceWithUnit = (
  value: number | null | undefined,
  templates: WhatsAppPresentationTemplates,
): string | null => {
  const price = formatWhatsAppPrice(value);
  return price ? `${price} / ${templates.unit}` : null;
};

export const buildPriceLines = (
  price: { min: number | null; max: number | null; modal: number | null },
  templates: WhatsAppPresentationTemplates,
  compact = false,
): string[] => {
  const min = formatWhatsAppPrice(price.min);
  const max = formatWhatsAppPrice(price.max);
  const modal = formatWhatsAppPriceWithUnit(price.modal, templates);
  const allEqual =
    price.min !== null &&
    price.max !== null &&
    price.modal !== null &&
    price.min === price.max &&
    price.max === price.modal;

  if (allEqual) {
    return compact
      ? [`💰 ${templates.priceLabel}: ${modal}`].filter(
          (line): line is string => Boolean(line),
        )
      : [`💰 *${templates.priceLabel}*`, modal ?? ''];
  }

  const lines: string[] = [];

  if (modal) {
    lines.push(
      compact ? `💰 Modal: ${modal}` : `💰 *${templates.modalLabel}*\n${modal}`,
    );
  }

  if (min && max && min !== max) {
    lines.push(
      compact
        ? `📊 Range: ${min} – ${max}`
        : `📊 *${templates.rangeLabel}*\n${min} – ${max} / ${templates.unit}`,
    );
  } else if (!modal) {
    const singlePrice = min ?? max;

    if (singlePrice) {
      lines.push(
        compact
          ? `💰 ${templates.priceLabel}: ${singlePrice} / ${templates.unit}`
          : `💰 *${templates.priceLabel}*\n${singlePrice} / ${templates.unit}`,
      );
    }
  }

  return lines;
};
