const ALLOWED_SCHEMES = ['http:', 'https:', 'geo:', 'maps:'];

export function isSafeLocationUrl(value: string): boolean {
  const trimmed = value.trim();
  if (!trimmed) return false;
  try {
    const url = new URL(trimmed);
    return ALLOWED_SCHEMES.includes(url.protocol);
  } catch {
    return false;
  }
}

export function sanitizeLocationUrl(value: string | undefined): string | undefined {
  if (!value?.trim()) return undefined;
  const trimmed = value.trim();
  if (isSafeLocationUrl(trimmed)) return trimmed;
  return undefined;
}
