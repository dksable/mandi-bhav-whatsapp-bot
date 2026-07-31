export const fitWhatsAppMessageWithinLimit = (
  requiredSections: string[],
  optionalSections: string[],
  maxCharacters: number,
): string => {
  const sections = requiredSections.filter(Boolean);

  for (const optionalSection of optionalSections) {
    const candidate = [...sections, optionalSection].join('\n\n');

    if (candidate.length <= maxCharacters) {
      sections.push(optionalSection);
    }
  }

  return sections.join('\n\n');
};
