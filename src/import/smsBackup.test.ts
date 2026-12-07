import { describe, expect, it } from 'vitest';
import { extractMessageBodies, parseSmsBackupXml } from './smsBackup';

const XML = `<?xml version='1.0' encoding='UTF-8' standalone='yes' ?>
<smses count="3">
  <sms address="AlRajhiBank" date="1733600000000" type="1" body="PoS purchase&#10;Card:2997 ;Visa-Apple Pay&#10;At: Centrepoi&#10;Amount:68 SAR&#10;Balance: 42.28 SAR&#10;7/12/26 20:13" />
  <sms address="+966500000000" date="1733600001000" type="1" body="Hey are we still on for dinner?" />
  <sms address="Alrajhi" date="1733600002000" type="1" body="PoS purchase&#10;Card:2997 ;mada&#10;At: Jarir&#10;Amount:199 SAR&#10;Balance: 10 SAR&#10;8/12/26 10:00" />
</smses>`;

describe('parseSmsBackupXml', () => {
  it('keeps only Alrajhi bank messages', () => {
    const { messages, totalSms } = parseSmsBackupXml(XML);
    expect(totalSms).toBe(3);
    expect(messages).toHaveLength(2);
    expect(messages[0].body).toContain('Centrepoi');
    expect(messages[1].body).toContain('Jarir');
  });
});

describe('extractMessageBodies', () => {
  it('detects XML backups', () => {
    const result = extractMessageBodies(XML);
    expect(result.source).toBe('xml');
    expect(result.bodies).toHaveLength(2);
    expect(result.scanned).toBe(3);
  });

  it('passes plain text through', () => {
    const result = extractMessageBodies('PoS purchase\nAmount:1 SAR');
    expect(result.source).toBe('text');
    expect(result.bodies).toHaveLength(1);
  });
});
