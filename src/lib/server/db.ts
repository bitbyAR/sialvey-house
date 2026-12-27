import 'server-only';
import { createClient, type SupabaseClient } from '@supabase/supabase-js';

let client: SupabaseClient | undefined;

export class SetupError extends Error {}

export function env(name: 'SUPABASE_URL' | 'SUPABASE_SECRET_KEY' | 'SESSION_SECRET'): string {
  const value = process.env[name];
  if (!value) throw new SetupError(`Missing environment variable ${name}`);
  return value;
}

/** Server only: the secret key bypasses Row Level Security. */
export function db(): SupabaseClient {
  client ??= createClient(env('SUPABASE_URL'), env('SUPABASE_SECRET_KEY'), {
    auth: { persistSession: false, autoRefreshToken: false },
    global: { fetch: (input, init) => fetch(input, { ...init, cache: 'no-store' }) },
  });
  return client;
}
