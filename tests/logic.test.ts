import assert from 'node:assert/strict';
import { test } from 'node:test';
import { toCSV } from '../src/lib/csv.ts';
import { addMonths, dayName, formatNumber, isValidDate, parseAmount, retentionCutoff, sum, todayISO } from '../src/lib/format.ts';
import { budgetRows, effectiveBudgets, totals } from '../src/lib/summary.ts';
import type { Tx } from '../src/lib/types.ts';

const tx = (type: 'income' | 'expense', amount: number, categoryId = 'a'): Tx =>
  ({ id: String(Math.random()), type, amount, categoryId, description: '', date: '2026-12-01' });

test('today follows Pakistan time, not server time', () => {
  assert.equal(todayISO(new Date('2026-12-31T20:00:00Z')), '2027-01-01');
});

test('retention keeps this month and last month', () => {
  assert.equal(retentionCutoff('2026-12-27'), '2026-11-01');
  assert.equal(retentionCutoff('2027-01-01'), '2026-12-01');
  assert.equal(addMonths('2026-01', -1), '2025-12');
});

test('dates and days', () => {
  assert.ok(isValidDate('2028-02-29'));
  assert.ok(!isValidDate('2026-02-30'));
  assert.equal(dayName('2026-12-25', 'en'), 'Friday');
});

test('amounts', () => {
  assert.equal(parseAmount('1,50,000'), 150000);
  assert.equal(parseAmount('۱۵۰۰'), 1500);
  for (const bad of ['', '0', '-5', 'abc', '1.234', '1e5']) assert.equal(parseAmount(bad), null, bad);
  assert.equal(sum([0.1, 0.2]), 0.3);
  assert.equal(formatNumber(4200.5), '4,200.50');
  assert.equal(formatNumber(30000), '30,000');
});

test('totals and balance', () => {
  assert.deepEqual(totals([tx('income', 100), tx('expense', 130.5)]), { income: 100, expense: 130.5, balance: -30.5 });
});

test('a budget carries forward until changed, and 0 removes it', () => {
  const entries = [
    { categoryId: 'a', month: '2026-10', amount: 500 },
    { categoryId: 'a', month: '2026-12', amount: 0 },
  ];
  assert.equal(effectiveBudgets(entries, '2026-09').get('a'), undefined);
  assert.equal(effectiveBudgets(entries, '2026-11').get('a'), 500);
  assert.equal(effectiveBudgets(entries, '2027-02').get('a'), 0);
  assert.deepEqual(budgetRows(['a'], effectiveBudgets(entries, '2026-11'), [tx('expense', 20)]),
    [{ categoryId: 'a', budget: 500, spent: 20 }]);
});

test('CSV quotes text and defuses formulas', () => {
  assert.equal(toCSV([['=1+1', 'say "hi"', -5]]), '\uFEFF"\'=1+1","say ""hi""","-5"\r\n');
});
