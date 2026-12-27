import 'server-only';
import { createHash, createHmac, randomBytes, scrypt, timingSafeEqual } from 'node:crypto';
import { cookies, headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { db, env, SetupError } from './db';

const COOKIE = 'sh_session';
const SESSION_DAYS = 30;
export const PIN_PATTERN = /^\d{6,8}$/;

function derive(pin: string, salt: string): Promise<Buffer> {
  return new Promise((resolve, reject) =>
    scrypt(pin, salt, 32, (err, key) => (err ? reject(err) : resolve(key))));
}

async function hashPin(pin: string): Promise<string> {
  const salt = randomBytes(16).toString('hex');
  return `${salt}:${(await derive(pin, salt)).toString('hex')}`;
}

async function matches(pin: string, stored: string): Promise<boolean> {
  const [salt, hex] = stored.split(':');
  return timingSafeEqual(await derive(pin, salt), Buffer.from(hex, 'hex'));
}

async function readSetting(key: string): Promise<string | null> {
  const { data, error } = await db().from('app_settings').select('value').eq('key', key).maybeSingle();
  if (error) throw new Error(error.message);
  return data?.value ?? null;
}

/** The stored PIN hash. On the very first login it is created from INITIAL_PIN. */
async function pinHash(): Promise<string> {
  const stored = await readSetting('pin_hash');
  if (stored) return stored;
  const initial = process.env.INITIAL_PIN ?? '';
  if (!PIN_PATTERN.test(initial)) throw new SetupError('INITIAL_PIN must be 6 to 8 digits');
  const { error } = await db().from('app_settings')
    .upsert({ key: 'pin_hash', value: await hashPin(initial) }, { onConflict: 'key', ignoreDuplicates: true });
  if (error) throw new Error(error.message);
  return (await readSetting('pin_hash'))!;
}

function sign(payload: string): string {
  const secret = env('SESSION_SECRET');
  if (secret.length < 32) throw new SetupError('SESSION_SECRET must be at least 32 characters');
  return createHmac('sha256', secret).update(payload).digest('base64url');
}

// Changing the PIN changes this value, which signs out every other device.
const pinVersion = (hash: string) => createHash('sha256').update(hash).digest('base64url').slice(0, 16);

async function startSession(hash: string) {
  const expires = Date.now() + SESSION_DAYS * 86_400_000;
  const payload = `${expires}.${pinVersion(hash)}`;
  (await cookies()).set(COOKIE, `${payload}.${sign(payload)}`, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production' && process.env.INSECURE_COOKIE !== '1',
    path: '/',
    maxAge: SESSION_DAYS * 86_400,
  });
}

export async function isLoggedIn(): Promise<boolean> {
  const token = (await cookies()).get(COOKIE)?.value;
  if (!token) return false;
  const [expires, version, signature] = token.split('.');
  if (!signature) return false;
  const expected = sign(`${expires}.${version}`);
  if (signature.length !== expected.length
    || !timingSafeEqual(Buffer.from(signature), Buffer.from(expected))) return false;
  if (!(Number(expires) > Date.now())) return false;
  const stored = await readSetting('pin_hash');
  return stored !== null && pinVersion(stored) === version;
}

export async function requirePage() {
  if (!(await isLoggedIn())) redirect('/login');
}

async function clientKey(): Promise<string> {
  const h = await headers();
  const ip = h.get('x-real-ip') ?? h.get('x-forwarded-for')?.split(',')[0]?.trim() ?? 'unknown';
  return createHash('sha256').update(ip).digest('hex').slice(0, 24);
}

async function allowAttempt(): Promise<boolean> {
  const { data, error } = await db().rpc('register_pin_attempt', { p_client: await clientKey() });
  if (error) throw new Error(error.message);
  return data === true;
}

async function clearAttempts() {
  await db().from('pin_attempts').delete().eq('client', await clientKey());
}

export async function login(pin: string): Promise<'ok' | 'locked' | 'pinWrong'> {
  const hash = await pinHash();
  if (!(await allowAttempt())) return 'locked';
  if (!PIN_PATTERN.test(pin) || !(await matches(pin, hash))) return 'pinWrong';
  await clearAttempts();
  await startSession(hash);
  return 'ok';
}

export async function changePin(current: string, next: string): Promise<'ok' | 'locked' | 'pinWrong' | 'pinFormat'> {
  if (!PIN_PATTERN.test(next)) return 'pinFormat';
  if (!(await allowAttempt())) return 'locked';
  if (!(await matches(current, await pinHash()))) return 'pinWrong';
  const hash = await hashPin(next);
  const { error } = await db().from('app_settings')
    .upsert({ key: 'pin_hash', value: hash, updated_at: new Date().toISOString() });
  if (error) throw new Error(error.message);
  await clearAttempts();
  await startSession(hash);
  return 'ok';
}

export async function logout() {
  (await cookies()).delete(COOKIE);
}
