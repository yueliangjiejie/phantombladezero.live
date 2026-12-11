import {
  LocalizedGuide,
  localizedGuideMetadata,
} from '@/components/site/LocalizedGuide';

export const dynamic = 'force-static';

export function generateMetadata() {
  return localizedGuideMetadata('ru', 'triple-threat');
}

export default function Page() {
  return <LocalizedGuide locale="ru" slug="triple-threat" />;
}
