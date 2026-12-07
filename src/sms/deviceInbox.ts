import { Capacitor } from '@capacitor/core';
import { MessageType, SMSInboxReader } from 'capacitor-sms-inbox';
import type { PermissionStatus } from 'capacitor-sms-inbox';
import { isAlrajhiSms } from '../import/alrajhiFilter';

export interface DeviceSms {
  address?: string;
  body: string;
  dateMs?: number;
}

export function canReadDeviceSms(): boolean {
  return Capacitor.isNativePlatform() && Capacitor.getPlatform() === 'android';
}

export async function readAlrajhiFromDevice(options?: {
  maxCount?: number;
  minDateMs?: number;
}): Promise<{ messages: DeviceSms[]; permission: PermissionStatus['sms'] }> {
  if (!canReadDeviceSms()) {
    throw new Error('Device SMS reading is only available in the Android app.');
  }

  let permission = (await SMSInboxReader.checkPermissions()).sms;
  if (permission !== 'granted') {
    permission = (await SMSInboxReader.requestPermissions()).sms;
  }
  if (permission !== 'granted') {
    return { messages: [], permission };
  }

  // Pull a large inbox page, then keep Alrajhi-looking messages only.
  const { smsList } = await SMSInboxReader.getSMSList({
    filter: {
      type: MessageType.INBOX,
      maxCount: options?.maxCount ?? 2000,
      minDate: options?.minDateMs,
    },
  });

  const messages: DeviceSms[] = [];
  for (const sms of smsList ?? []) {
    const body = (sms.body ?? '').trim();
    if (!body) continue;
    if (!isAlrajhiSms(sms.address, body)) continue;
    messages.push({
      address: sms.address,
      body,
      dateMs: sms.date,
    });
  }

  return { messages, permission };
}
