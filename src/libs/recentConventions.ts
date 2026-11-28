const STORAGE_KEY = "fc24:recent-conventions";

export const getRecentConventions = (): string[] => {
  try {
    const stored = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
    return Array.isArray(stored) ? stored.filter((id): id is string => typeof id === "string").slice(0, 5) : [];
  } catch {
    return [];
  }
};

export const rememberConvention = (id: string) => {
  try {
    const recent = [id, ...getRecentConventions().filter((value) => value !== id)].slice(0, 5);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(recent));
  } catch {
    // Browsers with disabled storage can still navigate normally.
  }
};
