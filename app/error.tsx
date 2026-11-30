'use client';

import { GuruError } from '@/components/Guru/GuruScreen';

/** A page that throws while rendering: the Guru catches it again, and continuing calls `reset()`. */
export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return <GuruError error={error} reset={reset} />;
}
