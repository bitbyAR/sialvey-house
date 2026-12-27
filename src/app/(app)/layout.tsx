import { Shell } from '@/components/Shell';
import { retentionCutoff, todayISO } from '@/lib/format';
import { requirePage } from '@/lib/server/auth';
import { countOld } from '@/lib/server/data';

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  await requirePage();
  return <Shell oldCount={await countOld()} cutoff={retentionCutoff(todayISO())}>{children}</Shell>;
}
