import { createCipheriv, createDecipheriv, createHash, randomBytes, hkdfSync } from 'node:crypto';
import { connectDB } from '@/lib/db';
import { TrackingSettings } from '@/lib/models/TrackingSettings';

export type CapiEventName = 'PageView' | 'ViewContent' | 'AddToCart' | 'InitiateCheckout' | 'Purchase';

export interface CapiEventInput {
  eventName: CapiEventName;
  eventId: string;
  eventSourceUrl: string;
  customData?: Record<string, unknown>;
  clientIp?: string;
  clientUserAgent?: string;
  fbp?: string;
  fbc?: string;
  phone?: string;
}

function getEncryptionKey() {
  const sessionSecret = process.env.SESSION_SECRET;
  if (!sessionSecret) throw new Error('SESSION_SECRET is required to encrypt the Meta token.');
  return Buffer.from(hkdfSync(
    'sha256',
    Buffer.from(sessionSecret, 'utf8'),
    Buffer.from('vistora-meta-capi'),
    Buffer.from('capi-token-encryption-v1'),
    32
  ));
}

export function encryptMetaCapiToken(token: string) {
  const iv = randomBytes(12);
  const cipher = createCipheriv('aes-256-gcm', getEncryptionKey(), iv);
  const encrypted = Buffer.concat([cipher.update(token, 'utf8'), cipher.final()]);
  return [iv.toString('base64'), cipher.getAuthTag().toString('base64'), encrypted.toString('base64')].join('.');
}

function decryptMetaCapiToken(encryptedValue: string) {
  const [ivPart, tagPart, dataPart] = encryptedValue.split('.');
  if (!ivPart || !tagPart || !dataPart) throw new Error('Stored Meta token is malformed.');
  const decipher = createDecipheriv('aes-256-gcm', getEncryptionKey(), Buffer.from(ivPart, 'base64'));
  decipher.setAuthTag(Buffer.from(tagPart, 'base64'));
  return Buffer.concat([
    decipher.update(Buffer.from(dataPart, 'base64')),
    decipher.final(),
  ]).toString('utf8');
}

function normalizePhone(phone: string) {
  const digits = phone.replace(/\D/g, '');
  return digits.startsWith('0') && digits.length === 11 ? `880${digits.slice(1)}` : digits;
}

function hash(value: string) {
  return createHash('sha256').update(value.trim().toLowerCase()).digest('hex');
}

function cleanCustomData(input: Record<string, unknown> = {}) {
  const output: Record<string, string | number | string[]> = {};
  const value = Number(input.value);
  if (Number.isFinite(value) && value >= 0) output.value = value;

  if (typeof input.currency === 'string' && /^[A-Z]{3}$/.test(input.currency)) {
    output.currency = input.currency;
  }
  if (typeof input.content_type === 'string') output.content_type = input.content_type.slice(0, 40);
  if (typeof input.order_id === 'string') output.order_id = input.order_id.slice(0, 100);
  if (typeof input.num_items === 'number' && Number.isFinite(input.num_items)) output.num_items = Math.max(0, input.num_items);
  if (Array.isArray(input.content_ids)) {
    output.content_ids = input.content_ids
      .filter((id): id is string => typeof id === 'string')
      .slice(0, 50)
      .map(id => id.slice(0, 100));
  }
  return output;
}

export async function sendMetaCapiEvent(input: CapiEventInput) {
  try {
    await connectDB();
    const settings = await TrackingSettings.findOne().lean() as {
      pixelId: string;
      enabled: boolean;
      testEventCode: string;
      capiTokenEncrypted: string;
    } | null;
    if (!settings?.enabled || !settings.pixelId) return { sent: false, reason: 'pixel_disabled' as const };
    if (!settings.capiTokenEncrypted) return { sent: false, reason: 'token_missing' as const };
    const token = decryptMetaCapiToken(settings.capiTokenEncrypted);

    const userData: Record<string, string | string[]> = {};
    if (input.clientIp) userData.client_ip_address = input.clientIp;
    if (input.clientUserAgent) userData.client_user_agent = input.clientUserAgent.slice(0, 500);
    if (input.fbp) userData.fbp = input.fbp.slice(0, 200);
    if (input.fbc) userData.fbc = input.fbc.slice(0, 200);
    if (input.phone) {
      const normalizedPhone = normalizePhone(input.phone);
      if (normalizedPhone) userData.ph = [hash(normalizedPhone)];
    }

    const configuredVersion = process.env.META_GRAPH_API_VERSION || '';
    const graphVersion = /^v\d+\.\d+$/.test(configuredVersion) ? configuredVersion : 'v24.0';
    const url = new URL(`https://graph.facebook.com/${graphVersion}/${settings.pixelId}/events`);
    url.searchParams.set('access_token', token);
    const payload = {
      data: [{
        event_name: input.eventName,
        event_time: Math.floor(Date.now() / 1000),
        event_id: input.eventId,
        event_source_url: input.eventSourceUrl.slice(0, 1000),
        action_source: 'website',
        user_data: userData,
        custom_data: cleanCustomData(input.customData),
      }],
      ...(settings.testEventCode ? { test_event_code: settings.testEventCode } : {}),
    };

    const response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(4000),
    });
    if (!response.ok) return { sent: false, reason: 'meta_rejected' as const };
    return { sent: true as const };
  } catch {
    return { sent: false, reason: 'request_failed' as const };
  }
}
