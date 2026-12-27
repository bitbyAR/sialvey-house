import { SettingsView } from '@/components/SettingsView';
import { retentionCutoff, todayISO } from '@/lib/format';
import { requirePage } from '@/lib/server/auth';
import { getCategories, getTransactions } from '@/lib/server/data';

export default async function SettingsPage() {
  await requirePage();
  const cutoff = retentionCutoff(todayISO());
  const [old, categories] = await Promise.all([getTransactions({ before: cutoff }), getCategories()]);
  return <SettingsView old={old} cutoff={cutoff} categories={categories} />;
}
