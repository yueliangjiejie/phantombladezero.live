import Link from 'next/link';

import { NewsHub, newsHubMetadata } from '@/components/site/LocalizedNews';

export const dynamic = 'force-static';
export function generateMetadata() {
  return newsHubMetadata('ru');
}

const tripleThreatIntro =
  'Что это за бой, как он открывается и как пройти каждое из трёх лиц — короткий ответ и полный разбор в новом гайде.';

const tripleThreatCard = {
  margin: '0 auto',
  maxWidth: '72rem',
  padding: '2.5rem 1.5rem 3.5rem',
};

const tripleThreatTitle = {
  fontSize: '1.5rem',
  fontWeight: 700,
  margin: '0 0 0.75rem',
};

const tripleThreatText = {
  lineHeight: 1.6,
  margin: '0 0 1rem',
};

const tripleThreatLink = {
  color: '#7cc7ff',
  fontWeight: 600,
  textDecoration: 'underline',
};

export default function Page() {
  return (
    <>
      <NewsHub locale="ru" />
      <section style={tripleThreatCard}>
        <h2 style={tripleThreatTitle}>Phantom Blade Zero: Тройная угроза</h2>
        <p style={tripleThreatText}>{tripleThreatIntro}</p>
        <Link href="/ru/guides/triple-threat" style={tripleThreatLink}>
          Читать гайд «Тройная угроза» →
        </Link>
      </section>
    </>
  );
}
