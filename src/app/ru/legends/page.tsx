import {
  LocalizedLegends,
  localizedLegendsMetadata,
} from '@/components/site/LocalizedLegends';

export const dynamic = 'force-static';
export function generateMetadata() {
  return localizedLegendsMetadata('ru');
}
export default function Page() {
  return <LocalizedLegends locale="ru" />;
}
