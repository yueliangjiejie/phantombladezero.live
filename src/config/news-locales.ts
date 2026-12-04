export const NEWS_LOCALES = ['de', 'es', 'pt', 'ru'] as const;
export type NewsLocale = (typeof NEWS_LOCALES)[number];

export const NEWS_SLUGS = [
  'patch-1-0302256',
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
  artbook: '/guides/guide/artbook',
  'triple-threat-quest': '/guides/guide/triple-threat-quest',
  'weapons-and-shadow-armaments': '/guides/combat/weapons-and-shadow-armaments',
  'best-weapons': '/guides/combat/best-weapons',
  'seven-star-sword-formation': '/guides/bosses/seven-star-sword-formation',
  'first-week-combat-guide': '/guides/combat/first-week-combat-guide',
  'gold-masked-one': '/guides/bosses/gold-masked-one',
  'hua-deathly-betrothed': '/guides/bosses/hua-deathly-betrothed',
  'three-faced-puppet': '/guides/bosses/three-faced-puppet',
  'the-hunt': '/guides/bosses/the-hunt',
  'peng-meng': '/guides/bosses/peng-meng',
  'hua-qianxiao': '/guides/bosses/hua-qianxiao',
  'meng-hua': '/guides/bosses/meng-hua',
  'mu-xiaokui': '/guides/bosses/mu-xiaokui',
  'zuo-shang-true-long': '/guides/bosses/zuo-shang-true-long',
  'mo-yuan': '/guides/bosses/mo-yuan',
  'leng-tu': '/guides/bosses/leng-tu',
  'controller-and-display-options':
    '/guides/guide/controller-and-display-options',
  'key-art': '/guides/guide/key-art',
  'system-requirements': '/system-requirements',
  faq: '/faq',
  support: '/support',
} as const;
export type LocalizedGuideSlug = keyof typeof LOCALIZED_GUIDE_PATHS;
export const LOCALIZED_UTILITY_SLUGS = [
  'system-requirements',
  'faq',
  'support',
] as const;
export type LocalizedUtilitySlug = (typeof LOCALIZED_UTILITY_SLUGS)[number];

export function localizedGuideStaticParams() {
  return Object.entries(LOCALIZED_GUIDE_PATHS)
    .filter(
      ([slug, guidePath]) =>
        guidePath.startsWith('/guides/') &&
        slug !== 'getting-started' &&
        slug !== 'complete-guide'
    )
    .map(([slug, guidePath]) => ({ category: guidePath.split('/')[2], slug }));
}

export function localizedUtilitySlug(
  slug: string
): LocalizedUtilitySlug | undefined {
  return LOCALIZED_UTILITY_SLUGS.find((candidate) => candidate === slug);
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
    path === '/' ||
    path === '/about' ||
    path === '/contact' ||
    path === '/guides/bosses' ||
    isPublishedNewsPath(path) ||
    Object.values(LOCALIZED_GUIDE_PATHS).some((guidePath) => guidePath === path)
  );
}

export function newsLocalePath(locale: NewsLocale, path: string): string {
  return path === '/' ? `/${locale}` : `/${locale}${path}`;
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
    bosses: string;
    guides: string;
    help: string;
    news: string;
    newsDescription: string;
    search: string;
    searchPlaceholder: string;
    noResults: string;
    contact: string;
    about: string;
    navigation: string;
    menu: string;
    legends: string;
    backToTop: string;
    faq: string;
  }
> = {
  de: {
    language: 'Deutsch',
    langTag: 'de',
    title: 'Phantom Blade Zero: Guides und offizielle Meldungen',
    description:
      'Unabhängiger Wegweiser zu Veröffentlichung, PC-Anforderungen, Einstieg, Kampfsystem, Bossen und datierten S-GAME-Meldungen.',
    archive: 'Guides und Nachrichten',
    home: 'Startseite',
    fullSite: 'Vollständiges Archiv auf Englisch',
    read: 'Meldung lesen',
    published: 'Veröffentlicht',
    sourceNote: 'Die Quellen und ihre ursprünglichen Daten stehen im Artikel.',
    languages: 'Sprachen',
    disclaimer: 'Unabhängiges Fanarchiv. Keine Verbindung zu S-GAME.',
    startGuide: 'Einstieg: Kauf, Installation und erste Schritte',
    completeGuide: 'Vollständiger Guide: alle geprüften Themen',
    bosses: 'Boss-Guides',
    guides: 'Spielinfos und Guides',
    help: 'Hilfe und PC-Anforderungen',
    news: 'Offizielle Meldungen',
    newsDescription:
      'Datierte Mitteilungen von S-GAME zu Veröffentlichung, Vorabdownload, Start-Update und Vorbestellung mit Originalquellen.',
    search: 'Artikel durchsuchen',
    searchPlaceholder: 'Titel, Boss oder Thema eingeben',
    noResults: 'Keine passenden Artikel gefunden.',
    contact: 'Kontakt',
    about: 'Über diese Website',
    navigation: 'Navigation',
    menu: 'Menü',
    legends: 'Legenden',
    backToTop: 'Zurück nach oben',
    faq: 'Häufige Fragen',
  },
  es: {
    language: 'Español',
    langTag: 'es',
    title: 'Phantom Blade Zero: guías y comunicados oficiales',
    description:
      'Índice independiente sobre lanzamiento, requisitos de PC, primeros pasos, combate, jefes y comunicados fechados de S-GAME.',
    archive: 'Guías y noticias',
    home: 'Inicio',
    fullSite: 'Archivo completo en inglés',
    read: 'Leer comunicado',
    published: 'Publicado',
    sourceNote: 'Las fuentes y sus fechas originales figuran en cada artículo.',
    languages: 'Idiomas',
    disclaimer:
      'Archivo independiente de aficionados. Sin relación con S-GAME.',
    startGuide: 'Primeros pasos: compra e instalación',
    completeGuide: 'Guía completa: todos los temas comprobados',
    bosses: 'Guías de jefes',
    guides: 'Información y guías',
    help: 'Ayuda y requisitos de PC',
    news: 'Comunicados oficiales',
    newsDescription:
      'Comunicados fechados de S-GAME sobre lanzamiento, precarga, actualización inicial y reservas, con fuentes originales.',
    search: 'Buscar artículos',
    searchPlaceholder: 'Buscar título, jefe o tema',
    noResults: 'No se encontraron artículos.',
    contact: 'Contacto',
    about: 'Sobre este sitio',
    navigation: 'Navegación',
    menu: 'Menú',
    legends: 'Leyendas',
    backToTop: 'Volver arriba',
    faq: 'Preguntas frecuentes',
  },
  pt: {
    language: 'Português (Brasil)',
    langTag: 'pt-BR',
    title: 'Phantom Blade Zero: guias e comunicados oficiais',
    description:
      'Índice independente sobre lançamento, requisitos para PC, primeiros passos, combate, chefes e comunicados datados da S-GAME.',
    archive: 'Guias e notícias',
    home: 'Início',
    fullSite: 'Arquivo completo em inglês',
    read: 'Ler comunicado',
    published: 'Publicado',
    sourceNote: 'As fontes e suas datas originais constam de cada artigo.',
    languages: 'Idiomas',
    disclaimer: 'Arquivo independente de fãs. Sem vínculo com a S-GAME.',
    startGuide: 'Primeiros passos: compra e instalação',
    completeGuide: 'Guia completo: todos os temas verificados',
    bosses: 'Guias de chefes',
    guides: 'Informações e guias',
    help: 'Ajuda e requisitos para PC',
    news: 'Comunicados oficiais',
    newsDescription:
      'Comunicados datados da S-GAME sobre lançamento, pré-carregamento, atualização inicial e pré-venda, com fontes originais.',
    search: 'Buscar artigos',
    searchPlaceholder: 'Buscar título, chefe ou assunto',
    noResults: 'Nenhum artigo encontrado.',
    contact: 'Contato',
    about: 'Sobre o site',
    navigation: 'Navegação',
    menu: 'Menu',
    legends: 'Lendas',
    backToTop: 'Voltar ao topo',
    faq: 'Perguntas frequentes',
  },
  ru: {
    language: 'Русский',
    langTag: 'ru',
    title: 'Phantom Blade Zero: руководства и официальные сообщения',
    description:
      'Независимый путеводитель по выходу игры, требованиям для ПК, первым шагам, бою, боссам и датированным сообщениям S-GAME.',
    archive: 'Руководства и новости',
    home: 'Главная',
    fullSite: 'Полный архив на английском',
    read: 'Читать сообщение',
    published: 'Опубликовано',
    sourceNote: 'Источники и даты исходных публикаций указаны в статьях.',
    languages: 'Языки',
    disclaimer: 'Независимый фанатский архив. Не связан с S-GAME.',
    startGuide: 'Первые шаги: покупка и установка',
    completeGuide: 'Полное руководство по проверенным темам',
    bosses: 'Гиды по боссам',
    guides: 'Материалы и руководства',
    help: 'Помощь и требования для ПК',
    news: 'Официальные сообщения',
    newsDescription:
      'Датированные сообщения S-GAME о выходе игры, предзагрузке, стартовом обновлении и предзаказе со ссылками на источники.',
    search: 'Поиск по статьям',
    searchPlaceholder: 'Название, босс или тема',
    noResults: 'Подходящие статьи не найдены.',
    contact: 'Связаться с нами',
    about: 'О сайте',
    navigation: 'Навигация',
    menu: 'Меню',
    legends: 'Легенды',
    backToTop: 'Наверх',
    faq: 'Частые вопросы',
  },
};
