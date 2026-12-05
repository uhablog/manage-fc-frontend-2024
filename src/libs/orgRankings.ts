// Keep repeated query parameters so the backend can reject ambiguous conditions.
export function rankingSearchParams(search: URLSearchParams) {
  const result = new URLSearchParams();
  for (const key of ['year', 'target', 'metric', 'grouping', 'member_user_id']) {
    for (const value of search.getAll(key)) result.append(key, value);
  }
  return result;
}

export function rankingPageQuery(searchParams?: Record<string, string | string[] | undefined>) {
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(searchParams || {})) {
    if (value === undefined) continue;
    for (const item of Array.isArray(value) ? value : [value]) search.append(key, item);
  }
  return rankingSearchParams(search).toString();
}
