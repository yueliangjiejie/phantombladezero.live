import {
  LocalizedGettingStarted,
  localizedGuideMetadata,
} from '@/components/site/LocalizedGuide';

export const dynamic = 'force-static';
export function generateMetadata() {
  return localizedGuideMetadata('de');
}
export default function Page() {
  return <LocalizedGettingStarted locale="de" />;
}
