export const NEWS_LOCALES = ['de', 'es', 'pt', 'ru'] as const;
export type NewsLocale = (typeof NEWS_LOCALES)[number];

export const NEWS_SLUGS = [
  'day-one-patch',
  'preload-and-launch',
  'preorder-trailer',
  'release-date-letter',
] as const;

export const START_GUIDE_PATH = '/guides/guide/getting-started';
export const COMPLETE_GUIDE_PATH = '/guides/guide/complete-guide';
export const LOCALIZED_GUIDE_PATHS = {
  'getting-started': START_GUIDE_PATH,
  'complete-guide': COMPLETE_GUIDE_PATH,
  'game-overview': '/guides/guide/game-overview',
  'deluxe-edition-upgrade': '/guides/guide/deluxe-edition-upgrade',
  'weapons-and-shadow-armaments': '/guides/combat/weapons-and-shadow-armaments',
  'seven-star-sword-formation': '/guides/bosses/seven-star-sword-formation',
} as const;
export type LocalizedGuideSlug = keyof typeof LOCALIZED_GUIDE_PATHS;

export function localizedGuideStaticParams() {
  return Object.entries(LOCALIZED_GUIDE_PATHS)
    .filter(([slug]) => slug !== 'getting-started' && slug !== 'complete-guide')
    .map(([slug, guidePath]) => ({ category: guidePath.split('/')[2], slug }));
}

export function localizedGuideSlug(
  category: string,
  slug: string
): LocalizedGuideSlug | undefined {
  const path = LOCALIZED_GUIDE_PATHS[slug as LocalizedGuideSlug];
  return path === `/guides/${category}/${slug}`
    ? (slug as LocalizedGuideSlug)
    : undefined;
}

export function isPublishedNewsPath(path: string): boolean {
  return (
    path === '/guides/news' ||
    NEWS_SLUGS.some((slug) => path === `/guides/news/${slug}`)
  );
}

export function isPublishedInternationalPath(path: string): boolean {
  return (
    isPublishedNewsPath(path) ||
    Object.values(LOCALIZED_GUIDE_PATHS).some((guidePath) => guidePath === path)
  );
}

export function newsLocalePath(locale: NewsLocale, path: string): string {
  return path === '/guides/news' ? `/${locale}` : `/${locale}${path}`;
}

export const NEWS_COPY: Record<
  NewsLocale,
  {
    language: string;
    langTag: string;
    title: string;
    description: string;
    archive: string;
    home: string;
    fullSite: string;
    read: string;
    published: string;
    sourceNote: string;
    languages: string;
    disclaimer: string;
    startGuide: string;
    completeGuide: string;
  }
> = {
  de: {
    language: 'Deutsch',
    langTag: 'de',
    title: 'Phantom Blade Zero: offizielle Meldungen',
    description:
      'Datierte Meldungen von S-GAME zu Veröffentlichung, Vorabdownload, Start-Update und Vorbestellung, mit Links zu den Originalquellen.',
    archive: 'Offizielle Meldungen',
    home: 'Nachrichtenübersicht',
    fullSite: 'Vollständiges Archiv auf Englisch',
    read: 'Meldung lesen',
    published: 'Veröffentlicht',
    sourceNote: 'Die Quellen und ihre ursprünglichen Daten stehen im Artikel.',
    languages: 'Sprachen',
    disclaimer: 'Unabhängiges Fanarchiv. Keine Verbindung zu S-GAME.',
    startGuide: 'Einstieg: Kauf, Installation und erste Schritte',
    completeGuide: 'Vollständiger Guide: alle geprüften Themen',
  },
  es: {
    language: 'Español',
    langTag: 'es',
    title: 'Phantom Blade Zero: comunicados oficiales',
    description:
      'Comunicados fechados de S-GAME sobre el lanzamiento, la precarga, la actualización inicial y las reservas, con enlaces a las fuentes originales.',
    archive: 'Comunicados oficiales',
    home: 'Archivo de noticias',
    fullSite: 'Archivo completo en inglés',
    read: 'Leer comunicado',
    published: 'Publicado',
    sourceNote: 'Las fuentes y sus fechas originales figuran en cada artículo.',
    languages: 'Idiomas',
    disclaimer:
      'Archivo independiente de aficionados. Sin relación con S-GAME.',
    startGuide: 'Primeros pasos: compra e instalación',
    completeGuide: 'Guía completa: todos los temas comprobados',
  },
  pt: {
    language: 'Português (Brasil)',
    langTag: 'pt-BR',
    title: 'Phantom Blade Zero: comunicados oficiais',
    description:
      'Comunicados datados da S-GAME sobre lançamento, pré-carregamento, atualização inicial e pré-venda, com links para as fontes originais.',
    archive: 'Comunicados oficiais',
    home: 'Arquivo de notícias',
    fullSite: 'Arquivo completo em inglês',
    read: 'Ler comunicado',
    published: 'Publicado',
    sourceNote: 'As fontes e suas datas originais constam de cada artigo.',
    languages: 'Idiomas',
    disclaimer: 'Arquivo independente de fãs. Sem vínculo com a S-GAME.',
    startGuide: 'Primeiros passos: compra e instalação',
    completeGuide: 'Guia completo: todos os temas verificados',
  },
  ru: {
    language: 'Русский',
    langTag: 'ru',
    title: 'Phantom Blade Zero: официальные сообщения',
    description:
      'Датированные сообщения S-GAME о выходе игры, предзагрузке, стартовом обновлении и предзаказе со ссылками на первоисточники.',
    archive: 'Официальные сообщения',
    home: 'Архив новостей',
    fullSite: 'Полный архив на английском',
    read: 'Читать сообщение',
    published: 'Опубликовано',
    sourceNote: 'Источники и даты исходных публикаций указаны в статьях.',
    languages: 'Языки',
    disclaimer: 'Независимый фанатский архив. Не связан с S-GAME.',
    startGuide: 'Первые шаги: покупка и установка',
    completeGuide: 'Полное руководство по проверенным темам',
  },
};
