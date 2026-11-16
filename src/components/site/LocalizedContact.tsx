import type { Metadata } from 'next';
import Link from 'next/link';

import { gameConfig } from '@/config/game';
import { NEWS_COPY, type NewsLocale } from '@/config/news-locales';
import { hreflangAlternates, SHARE_IMAGE } from '@/shared/lib/seo';

const CONTACT_COPY: Record<
  NewsLocale,
  {
    title: string;
    description: string;
    intro: string;
    email: string;
    include: string;
    details: string[];
    gameIssues: string;
    support: string;
  }
> = {
  de: {
    title: 'Kontakt zur Redaktion',
    description:
      'Melde falsche Quellen, sachliche Korrekturen oder technische Probleme dieser unabhängigen Fan-Website.',
    intro:
      'Diese Adresse ist für Hinweise zu unseren Artikeln und zur Website gedacht. Wir können keine Spielkonten, Bestellungen, Erstattungen oder Spielstände bearbeiten.',
    email: 'E-Mail an die Redaktion',
    include: 'Bei einer Korrektur bitte angeben',
    details: [
      'Die URL unserer Seite, die korrigiert werden soll.',
      'Eine öffentlich prüfbare Quelle und, falls bekannt, deren Veröffentlichungsdatum.',
      'Bei einem Website-Fehler: die Schritte, mit denen er sich wiederholen lässt.',
    ],
    gameIssues: 'Bei Problemen mit dem Spiel nutze bitte',
    support: 'die Seite mit dem offiziellen S-GAME-Support',
  },
  es: {
    title: 'Contacto editorial',
    description:
      'Comunica fuentes incorrectas, correcciones de datos o problemas técnicos de este sitio independiente de aficionados.',
    intro:
      'Esta dirección sirve para avisos sobre nuestros artículos y el sitio web. No podemos gestionar cuentas del juego, pedidos, reembolsos ni partidas guardadas.',
    email: 'Correo editorial',
    include: 'Para proponer una corrección, incluye',
    details: [
      'La URL de nuestra página que necesita corrección.',
      'Una fuente pública verificable y, si se conoce, su fecha de publicación.',
      'Si se trata de un fallo del sitio, los pasos para reproducirlo.',
    ],
    gameIssues: 'Para problemas con el juego, consulta',
    support: 'la página de soporte oficial de S-GAME',
  },
  pt: {
    title: 'Contato editorial',
    description:
      'Informe fontes incorretas, correções factuais ou problemas técnicos deste site independente de fãs.',
    intro:
      'Este endereço recebe avisos sobre nossos artigos e o site. Não podemos cuidar de contas do jogo, pedidos, reembolsos ou arquivos de progresso.',
    email: 'E-mail editorial',
    include: 'Para sugerir uma correção, inclua',
    details: [
      'A URL da nossa página que precisa de correção.',
      'Uma fonte pública verificável e, se houver, sua data de publicação.',
      'Em caso de erro no site, os passos para reproduzi-lo.',
    ],
    gameIssues: 'Para problemas com o jogo, consulte',
    support: 'a página de suporte oficial da S-GAME',
  },
  ru: {
    title: 'Связь с редакцией',
    description:
      'Сообщите о неверном источнике, фактической ошибке или технической проблеме этого независимого фанатского сайта.',
    intro:
      'Этот адрес предназначен для замечаний к нашим статьям и работе сайта. Мы не можем обслуживать игровые аккаунты, заказы, возвраты или сохранения.',
    email: 'Электронная почта редакции',
    include: 'Для исправления укажите',
    details: [
      'Адрес нашей страницы, которую нужно исправить.',
      'Общедоступный проверяемый источник и, если известно, дату его публикации.',
      'При неполадке сайта — действия, позволяющие её повторить.',
    ],
    gameIssues: 'При проблемах с игрой обратитесь к',
    support: 'странице официальной поддержки S-GAME',
  },
};

export function localizedContactMetadata(locale: NewsLocale): Metadata {
  const copy = CONTACT_COPY[locale];
  const url = `${gameConfig.origin}/${locale}/contact`;
  return {
    title: `${copy.title} | Phantom Blade Zero`,
    description: copy.description,
    robots: { index: false, follow: true },
    alternates: {
      canonical: url,
      languages: hreflangAlternates('/contact'),
    },
    openGraph: {
      title: copy.title,
      description: copy.description,
      url,
      images: SHARE_IMAGE,
    },
    twitter: {
      card: 'summary_large_image',
      title: copy.title,
      description: copy.description,
      images: SHARE_IMAGE,
    },
  };
}

export function LocalizedContact({ locale }: { locale: NewsLocale }) {
  const copy = CONTACT_COPY[locale];
  return (
    <main className="pt-8 sm:pt-12">
      <nav
        aria-label={NEWS_COPY[locale].home}
        className="text-sm text-[#c7c0b2]"
      >
        <Link href={`/${locale}`} className="underline underline-offset-4">
          {NEWS_COPY[locale].home}
        </Link>
        <span aria-hidden="true"> / </span>
        <span>{copy.title}</span>
      </nav>
      <h1 className="mt-7 max-w-3xl text-3xl leading-tight font-semibold sm:text-5xl">
        {copy.title}
      </h1>
      <p className="mt-4 max-w-3xl text-base leading-7 text-[#c7c0b2]">
        {copy.description}
      </p>
      <p className="mt-6 max-w-3xl leading-7 text-[#c7c0b2]">{copy.intro}</p>
      <section className="mt-8 max-w-2xl border border-[#9b824c]/40 bg-[#171b1b]/80 p-5 sm:p-6">
        <h2 className="text-sm font-semibold text-[#d0ab61]">{copy.email}</h2>
        <a
          href={`mailto:${gameConfig.contactEmail}`}
          className="mt-3 inline-block max-w-full text-xl [overflow-wrap:anywhere] text-[#e3c174] underline underline-offset-4"
        >
          {gameConfig.contactEmail}
        </a>
      </section>
      <section className="mt-10 max-w-3xl">
        <h2 className="text-xl font-semibold">{copy.include}</h2>
        <ul className="mt-4 list-disc space-y-2 pl-6 leading-7 text-[#c7c0b2]">
          {copy.details.map((detail) => (
            <li key={detail}>{detail}</li>
          ))}
        </ul>
      </section>
      <p className="mt-8 max-w-3xl leading-7 text-[#c7c0b2]">
        {copy.gameIssues}{' '}
        <Link
          href={`/${locale}/support`}
          className="inline-flex min-h-11 items-center text-[#e3c174] underline underline-offset-4"
        >
          {copy.support}
        </Link>
        .
      </p>
    </main>
  );
}
