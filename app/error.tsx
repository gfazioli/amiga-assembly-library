'use client';

import { GuruError } from '@/components/Guru/GuruScreen';

/**
 * A page that throws while rendering: the Guru catches it again, and continuing calls Next's
 * `retry()`, which fetches the segment again and re-renders it. Next forwards whatever was
 * thrown, so a value that is not an Error becomes one: the Guru's boundary reads `null` as
 * "no error".
 */
export default function Error({ error, retry }: { error: unknown; retry: () => void }) {
  const caught = error instanceof globalThis.Error ? error : new globalThis.Error(String(error));
  return <GuruError error={caught} retry={retry} />;
}
