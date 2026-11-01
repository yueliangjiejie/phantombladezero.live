import {
  LocalizedGuide,
  localizedGuideMetadata,
} from '@/components/site/LocalizedGuide';

export const dynamic = 'force-static';
export function generateMetadata() {
  return localizedGuideMetadata('pt', 'complete-guide');
}
export default function Page() {
  return <LocalizedGuide locale="pt" slug="complete-guide" />;
}
