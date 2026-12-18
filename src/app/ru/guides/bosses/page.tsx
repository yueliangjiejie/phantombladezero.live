import Link from 'next/link';

import {
  LocalizedBossHub,
  localizedBossHubMetadata,
} from '@/components/site/LocalizedGuide';

export const dynamic = 'force-static';
export function generateMetadata() {
  return localizedBossHubMetadata('ru');
}

const tripleThreatIntro =
  'Условия появления тройной битвы, тактика против каждого из трёх лиц (включая трехликую марионетку) и типичные ошибки.';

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
      <LocalizedBossHub locale="ru" />
      <section style={tripleThreatCard}>
        <h2 style={tripleThreatTitle}>Босс-гайд: Тройная угроза</h2>
        <p style={tripleThreatText}>{tripleThreatIntro}</p>
        <Link href="/ru/guides/triple-threat" style={tripleThreatLink}>
          Стратегия «Тройной угрозы» →
        </Link>
      </section>
    </>
  );
}
