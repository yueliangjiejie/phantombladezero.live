import {
  LocalizedContact,
  localizedContactMetadata,
} from '@/components/site/LocalizedContact';

export const dynamic = 'force-static';
export function generateMetadata() {
  return localizedContactMetadata('de');
}
export default function Page() {
  return <LocalizedContact locale="de" />;
}
