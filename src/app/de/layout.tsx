import { ClarityScript } from '@/components/site/ClarityScript';
import { NewsLayout } from '@/components/site/LocalizedNews';

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <NewsLayout locale="de">
      <ClarityScript />
      {children}
    </NewsLayout>
  );
}
