import {
  LocalizedBossHub,
  localizedBossHubMetadata,
} from '@/components/site/LocalizedGuide';

export const dynamic = 'force-static';
export function generateMetadata() {
  return localizedBossHubMetadata('de');
}
export default function Page() {
  return <LocalizedBossHub locale="de" />;
}
