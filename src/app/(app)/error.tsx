'use client';

import { Failure } from '@/components/States';

export default function ErrorPage({ reset, unstable_retry }: { reset: () => void; unstable_retry?: () => void }) {
  return <Failure retry={unstable_retry ?? reset} />;
}
