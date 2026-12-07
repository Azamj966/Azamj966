import { isAlrajhiSms } from './alrajhiFilter';

export interface RawSms {
  address?: string;
  body: string;
  dateMs?: number;
}

/**
 * Parse SMS Backup & Restore XML (and similar) into raw SMS rows,
 * keeping only Alrajhi-looking messages.
 */
export function parseSmsBackupXml(xml: string): { messages: RawSms[]; totalSms: number } {
  const messages: RawSms[] = [];
  let totalSms = 0;

  // Match <sms ... /> or <sms ...></sms>
  const smsTag = /<sms\b([^>]*?)(?:\/>|>([\s\S]*?)<\/sms>)/gi;
  let match: RegExpExecArray | null;

  while ((match = smsTag.exec(xml)) !== null) {
    totalSms += 1;
    const attrs = match[1] ?? '';
    const address = readAttr(attrs, 'address');
    const dateRaw = readAttr(attrs, 'date');
    let body = readAttr(attrs, 'body');
    if (!body && match[2]) body = decodeXml(match[2].trim());
    if (!body) continue;
    body = decodeXml(body);
    if (!isAlrajhiSms(address, body)) continue;
    messages.push({
      address: address || undefined,
      body,
      dateMs: dateRaw ? Number(dateRaw) : undefined,
    });
  }

  return { messages, totalSms };
}

function readAttr(attrs: string, name: string): string {
  const re = new RegExp(`${name}\\s*=\\s*"([^"]*)"`, 'i');
  const m = attrs.match(re);
  if (m) return m[1];
  const re2 = new RegExp(`${name}\\s*=\\s*'([^']*)'`, 'i');
  const m2 = attrs.match(re2);
  return m2?.[1] ?? '';
}

function decodeXml(value: string): string {
  return value
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&#10;/g, '\n')
    .replace(/&#13;/g, '\r')
    .replace(/&#(\d+);/g, (_, n) => String.fromCharCode(Number(n)))
    .replace(/&amp;/g, '&');
}

/**
 * Accept a free-form dump: either SMS Backup XML or plain pasted bodies.
 */
export function extractMessageBodies(input: string): {
  bodies: string[];
  source: 'xml' | 'text';
  scanned?: number;
} {
  const trimmed = input.trim();
  if (/<sms\b/i.test(trimmed) || /<smses\b/i.test(trimmed)) {
    const { messages, totalSms } = parseSmsBackupXml(trimmed);
    return {
      bodies: messages.map((m) => m.body),
      source: 'xml',
      scanned: totalSms,
    };
  }
  return { bodies: [trimmed], source: 'text' };
}
