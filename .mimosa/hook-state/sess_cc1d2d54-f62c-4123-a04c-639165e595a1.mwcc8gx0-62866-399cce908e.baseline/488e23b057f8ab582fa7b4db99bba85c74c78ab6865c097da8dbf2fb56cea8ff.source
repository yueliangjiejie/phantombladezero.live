import type { Metadata } from 'next';
import Link from 'next/link';

import { gameConfig } from '@/config/game';
import { NEWS_COPY, type NewsLocale } from '@/config/news-locales';
import { hreflangAlternates, SHARE_IMAGE } from '@/shared/lib/seo';

const COPY: Record<
  NewsLocale,
  {
    intro: string;
    heading: string;
    sources: string[];
    official: string;
    officialLabel: string;
    contact: string;
    officialUrl: string;
  }
> = {
  de: {
    intro:
      'phantombladezero.live ist ein unabhängiges, nicht offizielles Nachschlagewerk zu Phantom Blade Zero. Wir ordnen öffentlich zugängliche Informationen ein und kennzeichnen ältere Spielszenen mit dem Datum ihrer ursprünglichen Veröffentlichung. S-GAME ist weder Betreiber noch Sponsor dieser Website.',
    heading: 'Quellen und Grenzen',
    sources: [
      'Angaben zu Veröffentlichung, Plattformen, Editionen und PC-Anforderungen verlinken auf die jeweiligen S-GAME-Quellen.',
      'Ältere Vorführungen belegen nur, was damals gezeigt wurde. Daraus leiten wir keine Werte, Beute oder sicheren Strategien für die veröffentlichte Version ab.',
      'Ein Datum der Quellenprüfung bedeutet nicht, dass wir den Inhalt selbst im Spiel getestet haben.',
    ],
    official: 'Für verbindliche Spielinformationen besuche die',
    officialLabel: 'offizielle Website von S-GAME',
    contact: 'Fehler in unseren Artikeln kannst du der Redaktion melden.',
    officialUrl: 'https://pbz.s-game.com/de-DE/',
  },
  es: {
    intro:
      'phantombladezero.live es una guía independiente y no oficial de Phantom Blade Zero. Organizamos información pública y señalamos la fecha original de las demostraciones antiguas. S-GAME no gestiona, respalda ni patrocina este sitio.',
    heading: 'Fuentes y límites',
    sources: [
      'Los datos sobre lanzamiento, plataformas, ediciones y requisitos de PC enlazan a las fuentes correspondientes de S-GAME.',
      'Las demostraciones antiguas solo muestran lo que se presentó entonces. No deducimos de ellas estadísticas, botín ni estrategias seguras para la versión publicada.',
      'La fecha de revisión de una fuente no significa que hayamos probado ese contenido dentro del juego.',
    ],
    official: 'Para consultar información oficial del juego, visita el',
    officialLabel: 'sitio de S-GAME',
    contact:
      'Si detectas un error en nuestros artículos, avisa a la redacción.',
    officialUrl: 'https://pbz.s-game.com/es-ES/',
  },
  pt: {
    intro:
      'phantombladezero.live é um guia independente e não oficial de Phantom Blade Zero. Organizamos informações públicas e indicamos a data original de demonstrações antigas. A S-GAME não administra, apoia nem patrocina este site.',
    heading: 'Fontes e limites',
    sources: [
      'Dados sobre lançamento, plataformas, edições e requisitos para PC têm links para as fontes correspondentes da S-GAME.',
      'Demonstrações antigas mostram apenas o que foi apresentado naquela época. Não inferimos delas atributos, recompensas ou estratégias garantidas para a versão lançada.',
      'A data de conferência de uma fonte não significa que testamos o conteúdo dentro do jogo.',
    ],
    official: 'Para informações oficiais sobre o jogo, acesse o',
    officialLabel: 'site da S-GAME',
    contact: 'Se encontrar um erro em nossos artigos, avise a redação.',
    officialUrl: 'https://pbz.s-game.com/pt-BR/',
  },
  ru: {
    intro:
      'phantombladezero.live — независимый неофициальный справочник по Phantom Blade Zero. Мы собираем сведения из открытых источников и указываем первоначальную дату старых игровых показов. S-GAME не управляет этим сайтом, не поддерживает и не спонсирует его.',
    heading: 'Источники и ограничения',
    sources: [
      'Сведения о выпуске, платформах, изданиях и системных требованиях сопровождаются ссылками на соответствующие материалы S-GAME.',
      'Старые демонстрации подтверждают лишь то, что показывали в то время. По ним нельзя достоверно определить характеристики, добычу или тактику для вышедшей версии.',
      'Дата проверки источника не означает, что мы сами проверили эти сведения в игре.',
    ],
    official: 'Официальные сведения об игре см. на',
    officialLabel: 'сайте S-GAME',
    contact: 'Об ошибке в наших статьях можно сообщить редакции.',
    officialUrl: 'https://pbz.s-game.com/ru-RU/',
  },
};

export function localizedAboutMetadata(locale: NewsLocale): Metadata {
  const url = `${gameConfig.origin}/${locale}/about`;
  const description = COPY[locale].intro;
  return {
    title: `${NEWS_COPY[locale].about} | Phantom Blade Zero`,
    description,
    alternates: { canonical: url, languages: hreflangAlternates('/about') },
    openGraph: {
      title: NEWS_COPY[locale].about,
      description,
      url,
      images: SHARE_IMAGE,
    },
    twitter: {
      card: 'summary_large_image',
      title: NEWS_COPY[locale].about,
      description,
      images: SHARE_IMAGE,
    },
  };
}

export function LocalizedAbout({ locale }: { locale: NewsLocale }) {
  const copy = COPY[locale];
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
        <span>{NEWS_COPY[locale].about}</span>
      </nav>
      <h1 className="mt-7 max-w-3xl text-3xl leading-tight font-semibold sm:text-5xl">
        {NEWS_COPY[locale].about}
      </h1>
      <p className="mt-6 max-w-3xl leading-7 text-[#c7c0b2]">{copy.intro}</p>
      <section className="mt-10 max-w-3xl">
        <h2 className="text-xl font-semibold">{copy.heading}</h2>
        <ul className="mt-4 list-disc space-y-3 pl-6 leading-7 text-[#c7c0b2]">
          {copy.sources.map((source) => (
            <li key={source}>{source}</li>
          ))}
        </ul>
      </section>
      <p className="mt-8 max-w-3xl leading-7 text-[#c7c0b2]">
        {copy.official}{' '}
        <a
          href={copy.officialUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="text-[#e3c174] underline underline-offset-4"
        >
          {copy.officialLabel}
        </a>
        .
      </p>
      <p className="mt-4 max-w-3xl leading-7 text-[#c7c0b2]">
        <Link
          href={`/${locale}/contact`}
          className="inline-flex min-h-11 items-center text-[#e3c174] underline underline-offset-4"
        >
          {copy.contact}
        </Link>
      </p>
    </main>
  );
}
