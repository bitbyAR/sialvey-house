'use server';

// Every change to the data goes through here. Each action checks the session
// and validates its input again: the browser is never trusted.
import { revalidatePath } from 'next/cache';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { isValidDate, isValidMonth, parseAmount, retentionCutoff, todayISO } from '@/lib/format';
import { LANG_COOKIE } from '@/lib/i18n';
import * as auth from '@/lib/server/auth';
import { setBudgetEntry } from '@/lib/server/data';
import { db, SetupError } from '@/lib/server/db';
import type { Category, ErrorCode, Result, TxInput, TxType } from '@/lib/types';

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const fail = (error: ErrorCode) => ({ ok: false as const, error });
const done = { ok: true as const, data: undefined };

function failure(e: unknown) {
  console.error(e);
  return fail(e instanceof SetupError ? 'setup' : 'server');
}

async function guarded<T>(work: () => Promise<Result<T>>): Promise<Result<T>> {
  try {
    if (!(await auth.isLoggedIn())) return fail('auth');
    const result = await work();
    if (result.ok) revalidatePath('/', 'layout');
    return result;
  } catch (e) {
    return failure(e);
  }
}

export async function loginAction(pin: string): Promise<Result> {
  try {
    const outcome = await auth.login(String(pin));
    return outcome === 'ok' ? done : fail(outcome);
  } catch (e) {
    return failure(e);
  }
}

export async function logoutAction() {
  await auth.logout();
  redirect('/login');
}

export async function setLanguageAction(lang: string) {
  (await cookies()).set(LANG_COOKIE, lang === 'ur' ? 'ur' : 'en',
    { path: '/', maxAge: 31_536_000, sameSite: 'lax' });
}

export async function changePinAction(current: string, next: string, again: string): Promise<Result> {
  return guarded(async () => {
    if (next !== again) return fail('pinMismatch');
    const outcome = await auth.changePin(String(current), String(next));
    return outcome === 'ok' ? done : fail(outcome);
  });
}

function txColumns(input: TxInput) {
  const amount = parseAmount(String(input.amount));
  const description = String(input.description ?? '').trim();
  if (amount === null) return fail('amount');
  if (input.type !== 'income' && input.type !== 'expense') return fail('server');
  if (!UUID.test(input.categoryId)) return fail('category');
  if (!isValidDate(input.date)) return fail('date');
  if (description.length > 200) return fail('description');
  return {
    ok: true as const,
    data: {
      type: input.type,
      amount,
      description,
      txn_date: input.date,
      expense_category_id: input.type === 'expense' ? input.categoryId : null,
      income_category_id: input.type === 'income' ? input.categoryId : null,
    },
  };
}

export async function addTransactionAction(input: TxInput): Promise<Result> {
  return guarded(async () => {
    const columns = txColumns(input);
    if (!columns.ok) return columns;
    if (!UUID.test(input.clientId)) return fail('server');
    const { error } = await db().from('transactions')
      .upsert({ ...columns.data, client_id: input.clientId },
        { onConflict: 'client_id', ignoreDuplicates: true });
    if (error) return error.code === '23503' ? fail('category') : failure(error);
    return done;
  });
}

export async function updateTransactionAction(id: string, input: TxInput): Promise<Result> {
  return guarded(async () => {
    const columns = txColumns(input);
    if (!columns.ok) return columns;
    if (!UUID.test(id)) return fail('server');
    const { data, error } = await db().from('transactions')
      .update({ ...columns.data, updated_at: new Date().toISOString() })
      .eq('id', id).select('id');
    if (error) return error.code === '23503' ? fail('category') : failure(error);
    return data.length ? done : fail('server');
  });
}

export async function deleteTransactionAction(id: string): Promise<Result> {
  return guarded(async () => {
    if (!UUID.test(id)) return fail('server');
    const { error } = await db().from('transactions').delete().eq('id', id);
    return error ? failure(error) : done;
  });
}

/** Manual clean-up. Only records older than the retention window can be removed here. */
export async function deleteOldAction(ids: string[]): Promise<Result<number>> {
  return guarded(async () => {
    if (!Array.isArray(ids) || !ids.every((id) => UUID.test(id))) return fail('server');
    const cutoff = retentionCutoff(todayISO());
    let deleted = 0;
    for (let i = 0; i < ids.length; i += 100) {
      const { data, error } = await db().from('transactions')
        .delete().in('id', ids.slice(i, i + 100)).lt('txn_date', cutoff).select('id');
      if (error) return failure(error);
      deleted += data.length;
    }
    return { ok: true, data: deleted };
  });
}

export async function addCategoryAction(type: TxType, name: string): Promise<Result<Category>> {
  return guarded(async () => {
    const clean = String(name).trim().replace(/\s+/g, ' ');
    if (!clean || clean.length > 40) return fail('categoryName');
    if (type !== 'income' && type !== 'expense') return fail('server');
    // Also refuse a name that repeats a built-in category's Urdu name.
    const existing = await db().from(`${type}_categories`).select('name_en,name_ur');
    if (existing.error) return failure(existing.error);
    const lower = clean.toLowerCase();
    if (existing.data.some((c) => c.name_en.toLowerCase() === lower || c.name_ur === clean)) {
      return fail('categoryExists');
    }
    const { data, error } = await db().from(`${type}_categories`)
      .insert({ name_en: clean, name_ur: clean }).select('id,name_en,name_ur').single();
    if (error) return error.code === '23505' ? fail('categoryExists') : failure(error);
    return { ok: true, data: { ...data, type } };
  });
}

export async function setBudgetAction(categoryId: string, month: string, amount: string): Promise<Result> {
  return guarded(async () => {
    const text = String(amount).trim();
    const value = text === '' || text === '0' ? 0 : parseAmount(text);
    if (value === null) return fail('amount');
    if (!UUID.test(categoryId) || !isValidMonth(month)) return fail('server');
    await setBudgetEntry(categoryId, month, value);
    return done;
  });
}
