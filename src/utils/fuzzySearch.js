/**
 * Computes the Levenshtein edit distance between two strings.
 * Represents the minimum number of single-character insertions,
 * deletions, or substitutions required to transform `a` into `b`.
 */
export function levenshteinDistance(a, b) {
  const s1 = a.toLowerCase();
  const s2 = b.toLowerCase();

  const len1 = s1.length;
  const len2 = s2.length;

  if (len1 === 0) return len2;
  if (len2 === 0) return len1;

  let prevRow = new Array(len2 + 1);
  let currRow = new Array(len2 + 1);

  for (let j = 0; j <= len2; j++) {
    prevRow[j] = j;
  }

  for (let i = 1; i <= len1; i++) {
    currRow[0] = i;
    for (let j = 1; j <= len2; j++) {
      const cost = s1[i - 1] === s2[j - 1] ? 0 : 1;
      currRow[j] = Math.min(
        prevRow[j] + 1,
        currRow[j - 1] + 1,
        prevRow[j - 1] + cost
      );
    }
    [prevRow, currRow] = [currRow, prevRow];
  }

  return prevRow[len2];
}

function tokenize(text) {
  return String(text || '')
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter(Boolean);
}

/**
 * Evaluates how well a book matches a search query under a configurable
 * maximum edit distance. Returns match metadata or null when outside threshold.
 */
export function matchBookWithDistance(book, rawQuery, maxEditDistance = 2) {
  const query = String(rawQuery || '').trim().toLowerCase();
  if (!query) {
    return { matched: true, distance: 0, matchType: 'all', matchedField: '' };
  }

  const fields = [
    { key: 'title', value: String(book.title || '').toLowerCase() },
    { key: 'author', value: String(book.author || '').toLowerCase() },
    { key: 'category', value: String(book.category || '').toLowerCase() },
    { key: 'id', value: String(book.id || '').toLowerCase() },
    { key: 'isbn', value: String(book.isbn || '').toLowerCase() },
  ];

  for (const field of fields) {
    if (field.value === query) {
      return { matched: true, distance: 0, matchType: 'exact', matchedField: field.key };
    }
  }

  for (const field of fields) {
    if (field.value.includes(query)) {
      return { matched: true, distance: 0, matchType: 'substring', matchedField: field.key };
    }
  }

  const queryTokens = tokenize(query);
  if (queryTokens.length === 0) {
    return { matched: true, distance: 0, matchType: 'all', matchedField: '' };
  }

  const fieldTokens = fields.flatMap((field) =>
    tokenize(field.value).map((token) => ({ field: field.key, token }))
  );

  let worstTokenDistance = 0;
  let totalTokenDistance = 0;
  let bestField = 'title';

  for (const qToken of queryTokens) {
    let bestForToken = Infinity;
    let bestFieldForToken = 'title';

    const allowedDist =
      qToken.length <= 1 ? 0 : Math.min(maxEditDistance, Math.max(1, qToken.length - 1));

    for (const candidate of fieldTokens) {
      if (candidate.token.includes(qToken)) {
        bestForToken = 0;
        bestFieldForToken = candidate.field;
        break;
      }

      const fullDist = levenshteinDistance(qToken, candidate.token);
      const prefixSlice = candidate.token.slice(0, Math.max(qToken.length, 1));
      const prefixDist =
        candidate.token.length >= qToken.length
          ? levenshteinDistance(qToken, prefixSlice)
          : Infinity;

      const dist = Math.min(fullDist, prefixDist);
      if (dist < bestForToken) {
        bestForToken = dist;
        bestFieldForToken = candidate.field;
      }
    }

    if (bestForToken > (maxEditDistance === 0 ? 0 : allowedDist)) {
      return null;
    }

    worstTokenDistance = Math.max(worstTokenDistance, bestForToken);
    totalTokenDistance += bestForToken;
    bestField = bestFieldForToken;
  }

  return {
    matched: true,
    distance: worstTokenDistance,
    totalDistance: totalTokenDistance,
    matchType: worstTokenDistance === 0 ? 'token' : 'fuzzy',
    matchedField: bestField,
  };
}

/**
 * Filters and ranks books by edit-distance relevance.
 */
export function searchBooks(books, query, maxEditDistance = 2) {
  const trimmed = String(query || '').trim();
  if (!trimmed) {
    return books.map((book) => ({
      book,
      match: { matched: true, distance: 0, matchType: 'all', matchedField: '' },
    }));
  }

  const results = [];
  for (const book of books) {
    const match = matchBookWithDistance(book, trimmed, maxEditDistance);
    if (match) {
      results.push({ book, match });
    }
  }

  results.sort((a, b) => {
    if (a.match.distance !== b.match.distance) {
      return a.match.distance - b.match.distance;
    }
    const order = { exact: 0, substring: 1, token: 2, fuzzy: 3 };
    const rankDiff = (order[a.match.matchType] ?? 9) - (order[b.match.matchType] ?? 9);
    if (rankDiff !== 0) return rankDiff;
    return a.book.title.localeCompare(b.book.title);
  });

  return results;
}
