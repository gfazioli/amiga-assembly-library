import { GuruNotFound } from '@/components/Guru/GuruScreen';

export const metadata = {
  title: 'Page not found',
};

/** The 404, on the Guru Meditation itself (react-amiga-guru-meditation): site-specific, not the template's. */
export default function NotFound() {
  return <GuruNotFound />;
}
