/** Likely Alrajhi Bank SMS senders (EN/AR short codes and labels). */
const SENDER_HINTS = [
  'alrajhi',
  'al rajhi',
  'الراجحي',
  '920003344',
  'rajhibank',
  'alrajhibank',
];

const BODY_HINTS = [
  /amount\s*:/i,
  /balance\s*:/i,
  /pos\s+purchase/i,
  /e-?commerce/i,
  /atm\s+withdrawal/i,
  /mada\s+purchase/i,
  /card\s*:/i,
  /at\s*:/i,
];

export function looksLikeAlrajhiSender(address: string | undefined | null): boolean {
  if (!address) return false;
  const normalized = address.toLowerCase().replace(/\s+/g, '');
  return SENDER_HINTS.some((hint) => normalized.includes(hint.replace(/\s+/g, '')));
}

export function looksLikeAlrajhiBody(body: string | undefined | null): boolean {
  if (!body) return false;
  const hits = BODY_HINTS.filter((re) => re.test(body)).length;
  return hits >= 2;
}

export function isAlrajhiSms(address: string | undefined | null, body: string): boolean {
  return looksLikeAlrajhiSender(address) || looksLikeAlrajhiBody(body);
}
