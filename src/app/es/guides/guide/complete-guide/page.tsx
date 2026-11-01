import {
  LocalizedGuide,
  localizedGuideMetadata,
} from '@/components/site/LocalizedGuide';

export const dynamic = 'force-static';
export function generateMetadata() {
  return localizedGuideMetadata('es', 'complete-guide');
}
export default function Page() {
  return <LocalizedGuide locale="es" slug="complete-guide" />;
}
