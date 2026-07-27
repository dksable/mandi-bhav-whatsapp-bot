export const normaliseForDictionaryMatch = (value: string): string =>
  value.trim().toLowerCase().replace(/\s+/g, ' ');
