import { redirect } from 'next/navigation';
import { LoginView } from '@/components/LoginView';
import { isLoggedIn } from '@/lib/server/auth';

export default async function LoginPage() {
  // A missing setup must still show the PIN screen, which then explains the problem.
  if (await isLoggedIn().catch(() => false)) redirect('/');
  return <LoginView />;
}
