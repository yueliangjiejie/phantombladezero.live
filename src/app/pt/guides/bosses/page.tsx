import {
  LocalizedBossHub,
  localizedBossHubMetadata,
} from '@/components/site/LocalizedGuide';

export const dynamic = 'force-static';
export function generateMetadata() {
  return localizedBossHubMetadata('pt');
}
export default function Page() {
  return <LocalizedBossHub locale="pt" />;
}
