import {
  LocalizedGuide,
  localizedGuideMetadata,
} from '@/components/site/LocalizedGuide';

// /ru/guides/triple-threat is a standalone three-segment route outside the
// LOCALIZED_GUIDE_PATHS registry (which only addresses /guides/<cat>/<slug>),
// so the slug and its route path are passed explicitly.
export const dynamic = 'force-static';
export function generateMetadata() {
  return localizedGuideMetadata(
    'ru',
    'triple-threat',
    '/ru/guides/triple-threat'
  );
}
export default function Page() {
  return (
    <LocalizedGuide
      locale="ru"
      slug="triple-threat"
      path="/ru/guides/triple-threat"
    />
  );
}
