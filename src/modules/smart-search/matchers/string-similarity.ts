export const levenshteinDistance = (left: string, right: string): number => {
  const previous = Array.from(
    { length: right.length + 1 },
    (_, index) => index,
  );

  for (let leftIndex = 0; leftIndex < left.length; leftIndex += 1) {
    const current = [leftIndex + 1];

    for (let rightIndex = 0; rightIndex < right.length; rightIndex += 1) {
      const substitutionCost = left[leftIndex] === right[rightIndex] ? 0 : 1;

      current[rightIndex + 1] = Math.min(
        (current[rightIndex] ?? Number.MAX_SAFE_INTEGER) + 1,
        (previous[rightIndex + 1] ?? Number.MAX_SAFE_INTEGER) + 1,
        (previous[rightIndex] ?? Number.MAX_SAFE_INTEGER) + substitutionCost,
      );
    }

    previous.splice(0, previous.length, ...current);
  }

  return previous[right.length] ?? Number.MAX_SAFE_INTEGER;
};

export const similarityScore = (left: string, right: string): number => {
  if (left.length === 0 && right.length === 0) {
    return 1;
  }

  const maxLength = Math.max(left.length, right.length);
  const distance = levenshteinDistance(left, right);

  return Number(Math.max(0, 1 - distance / maxLength).toFixed(4));
};
