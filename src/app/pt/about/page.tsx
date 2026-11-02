import {
  LocalizedAbout,
  localizedAboutMetadata,
} from '@/components/site/LocalizedAbout';

export const dynamic = 'force-static';
export function generateMetadata() {
  return localizedAboutMetadata('pt');
}
export default function Page() {
  return <LocalizedAbout locale="pt" />;
}
