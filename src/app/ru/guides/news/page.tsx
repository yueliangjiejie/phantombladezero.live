import {
  NewsArchive,
  newsArchiveMetadata,
} from '@/components/site/LocalizedNews';

export const dynamic = 'force-static';
export function generateMetadata() {
  return newsArchiveMetadata('ru');
}
export default function Page() {
  return <NewsArchive locale="ru" />;
}
