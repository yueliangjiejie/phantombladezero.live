import {
  NewsArchive,
  newsArchiveMetadata,
} from '@/components/site/LocalizedNews';

export const dynamic = 'force-static';
export function generateMetadata() {
  return newsArchiveMetadata('de');
}
export default function Page() {
  return <NewsArchive locale="de" />;
}
