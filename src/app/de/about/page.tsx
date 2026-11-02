import {
  LocalizedAbout,
  localizedAboutMetadata,
} from '@/components/site/LocalizedAbout';

export const dynamic = 'force-static';
export function generateMetadata() {
  return localizedAboutMetadata('de');
}
export default function Page() {
  return <LocalizedAbout locale="de" />;
}
