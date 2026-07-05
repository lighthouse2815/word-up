export type PracticeTokenFeedback = {
  token: string;
  status: 'match' | 'missing' | 'extra';
};

export type PracticeComparison = {
  score: number;
  matchedCount: number;
  expectedCount: number;
  actualCount: number;
  missingTokens: string[];
  extraTokens: string[];
  expectedTokens: PracticeTokenFeedback[];
  actualTokens: PracticeTokenFeedback[];
};

export function normalizePracticeText(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9'\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function toTokens(value: string): string[] {
  const normalized = normalizePracticeText(value);
  return normalized ? normalized.split(' ') : [];
}

export function comparePracticeText(
  expectedText: string,
  actualText: string,
): PracticeComparison {
  const expectedTokens = toTokens(expectedText);
  const actualTokens = toTokens(actualText);

  const matrix = Array.from({ length: expectedTokens.length + 1 }, () =>
    Array(actualTokens.length + 1).fill(0),
  );

  for (let row = 1; row <= expectedTokens.length; row += 1) {
    for (let column = 1; column <= actualTokens.length; column += 1) {
      if (expectedTokens[row - 1] === actualTokens[column - 1]) {
        matrix[row][column] = matrix[row - 1][column - 1] + 1;
      } else {
        matrix[row][column] = Math.max(matrix[row - 1][column], matrix[row][column - 1]);
      }
    }
  }

  const matchedExpectedIndexes = new Set<number>();
  const matchedActualIndexes = new Set<number>();

  let row = expectedTokens.length;
  let column = actualTokens.length;

  while (row > 0 && column > 0) {
    if (expectedTokens[row - 1] === actualTokens[column - 1]) {
      matchedExpectedIndexes.add(row - 1);
      matchedActualIndexes.add(column - 1);
      row -= 1;
      column -= 1;
    } else if (matrix[row - 1][column] >= matrix[row][column - 1]) {
      row -= 1;
    } else {
      column -= 1;
    }
  }

  const expectedFeedback: PracticeTokenFeedback[] = expectedTokens.map((token, index) => ({
    token,
    status: matchedExpectedIndexes.has(index) ? 'match' : 'missing',
  }));
  const actualFeedback: PracticeTokenFeedback[] = actualTokens.map((token, index) => ({
    token,
    status: matchedActualIndexes.has(index) ? 'match' : 'extra',
  }));

  const matchedCount = matchedExpectedIndexes.size;
  const denominator = expectedTokens.length + actualTokens.length;
  const score =
    denominator === 0 ? 100 : Math.round((2 * matchedCount * 100) / denominator);

  return {
    score,
    matchedCount,
    expectedCount: expectedTokens.length,
    actualCount: actualTokens.length,
    missingTokens: expectedFeedback
      .filter((item) => item.status === 'missing')
      .map((item) => item.token),
    extraTokens: actualFeedback
      .filter((item) => item.status === 'extra')
      .map((item) => item.token),
    expectedTokens: expectedFeedback,
    actualTokens: actualFeedback,
  };
}
