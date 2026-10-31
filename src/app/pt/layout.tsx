import { NewsLayout } from '@/components/site/LocalizedNews';

export default function Layout({ children }: { children: React.ReactNode }) {
  return <NewsLayout locale="pt">{children}</NewsLayout>;
}
