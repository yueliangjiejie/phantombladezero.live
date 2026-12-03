import {
  LocalizedGuide,
  localizedGuideMetadata,
} from '@/components/site/LocalizedGuide';

export const metadata = localizedGuideMetadata('ru', 'triple-threat');

export default function RuTripleThreatGuidePage() {
  return <LocalizedGuide locale="ru" slug="triple-threat" />;
}
