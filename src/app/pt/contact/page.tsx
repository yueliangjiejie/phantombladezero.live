import {
  LocalizedContact,
  localizedContactMetadata,
} from '@/components/site/LocalizedContact';

export const dynamic = 'force-static';
export function generateMetadata() {
  return localizedContactMetadata('pt');
}
export default function Page() {
  return <LocalizedContact locale="pt" />;
}
