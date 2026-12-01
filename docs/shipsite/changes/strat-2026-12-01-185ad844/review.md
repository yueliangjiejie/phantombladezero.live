# Проверка качества и сборки: strat-2026-12-01-185ad844

- Изменение: strat-2026-12-01-185ad844 — новая страница /ru/guides/triple-threat
- Снапшот: базовый коммит ccb5cb2566f56d904aa8b6966c3f0064c183362c
- Дата изменения контента (lastModified): 2026-12-01
- Характер проверки: статический разбор файлов из снапшота; код и контент не изменялись

## Сводка по критериям приёмки

| № | Критерий | Вердикт | Ключевые доказательства |
| --- | --- | --- | --- |
| 1 | Ключ phantom blade zero тройная угроза в title, meta description и H1; первый экран — ответ на русском | подтверждён | content/localized-guides/ru/triple-threat.mdx (frontmatter title и description), src/app/ru/guides/triple-threat/page.tsx (H1 из data.title, description в metadata/openGraph/twitter) |
| 2 | Взаимные ссылки трёх страниц; входы с /ru и /ru/guides/bosses | подтверждён | блок «Смотрите также» и основной текст новой страницы; обратные ссылки в content/localized-guides/ru/three-faced-puppet.mdx и content/localized-guides/ru/triple-threat-quest.mdx; aside-блоки в src/app/ru/page.tsx и src/app/ru/guides/bosses/page.tsx |
| 3 | Точный lastModified, запись в sitemap, прохождение сборки и quality gate | подтверждён статически; прогон команд — за детерминированным рантаймом | lastModified 2026-12-01 в MDX, вывод «Обновлено» и JSON-LD dateModified в page.tsx, запись ruTripleThreatPages в src/app/sitemap.ts; состав команд — в разделе «Команды» |

## Критерий 1 — ключ в title, meta, H1 и первый экран

- Title: `Phantom Blade Zero тройная угроза: как пройти тройной бой` (frontmatter MDX, отдаётся в metadata.title).
- Description: начинается с `Phantom Blade Zero тройная угроза — что это за тройной бой…`; тот же текст уходит в metadata.description, openGraph и twitter в src/app/ru/guides/triple-threat/page.tsx.
- H1: страница рендерит `h1` из frontmatter-заголовка, а ведущий markdown-заголовок из тела MDX вырезается регулярным выражением перед компиляцией — дублирующего H1 нет.
- Первый экран: сразу после H1 и description идёт абзац-ответ `Phantom Blade Zero тройная угроза — это три подряд идущих боя с личинами Аберрантной Трёхликой Марионетки…`, где названы условие запуска (колокол Леди Раскола, Плачущая Долина Ручья) и главный совет (копить Sha-Chi и не тратить расходники до фазы трехликой марионетки).
- Варианты написания: `тройная угроза phantom blade zero` и `phantom blade zero трехликая марионетка` вынесены в вопросы FAQ.

## Критерий 2 — перелинковка и входы

Исходящие с новой страницы (content/localized-guides/ru/triple-threat.mdx и src/app/ru/guides/triple-threat/page.tsx):

- /ru/guides/bosses/three-faced-puppet — в спойлер-абзаце, в разделе про три личины, в FAQ и в блоке «Смотрите также».
- /ru/guides/guide/triple-threat-quest — в спойлер-абзаце, в разделе про локацию, в шаге 5 маршрута, в FAQ и в блоке «Смотрите также».
- Дополнительно: /ru/guides/bosses и /ru (хлебные крошки и список «Смотрите также»).

Обратные ссылки на новую страницу:

- content/localized-guides/ru/three-faced-puppet.mdx → /ru/guides/triple-threat («есть отдельный маршрут по тройному бою с тремя личинами»).
- content/localized-guides/ru/triple-threat-quest.mdx → /ru/guides/triple-threat («в пошаговом разборе тройного боя»).

Входы в разделе-хабе:

- src/app/ru/page.tsx — aside-блок со ссылкой на /ru/guides/triple-threat (анкор `Phantom Blade Zero тройная угроза — как пройти тройной бой`).
- src/app/ru/guides/bosses/page.tsx — такой же aside-блок на ту же страницу.

Ограничение проверки: соответствие URL /ru/guides/guide/triple-threat-quest и /ru/guides/bosses/three-faced-puppet фактическим localized-маршрутам задаётся картой в src/config/news-locales.ts и общим локализованным роутом; эти файлы вне доступного набора чтения. Поэтому подтверждено, что целевые MDX-файлы существуют (content/localized-guides/ru/three-faced-puppet.mdx, content/localized-guides/ru/triple-threat-quest.mdx) и что те же строки URL используются на нескольких опубликованных страницах, но не сверено с самой картой роутинга.

## Критерий 3 — lastModified, sitemap, сборка

- lastModified: `2026-12-01` в content/localized-guides/ru/triple-threat.mdx, совпадает с `date` и с датой изменения; страница выводит «Обновлено» из data.lastModified (Intl, ru-RU, UTC) и отдаёт dateModified в JSON-LD Article.
- Sitemap: src/app/sitemap.ts добавляет запись через массив ruTripleThreatPages — url из localeUrl(/guides/triple-threat, ru), lastModified из frontmatter (fallback 2026-12-01), changeFrequency monthly, priority 0.6; запись добавляется только если тот же URL ещё не попал в localizedPages, то есть дубля не будет.
- Сборка и quality gate: `pnpm quality:gate` = format:check → lint → typecheck → validate:site → build. Эти команды выполняет детерминированный рантайм после применения патча; в рамках этого отчёта они не запускались (у проверяющего агента не было инструментов), поэтому статус ниже — «выполняется рантаймом», без самодекларации о прохождении.

## Команды

| Команда | Исполнитель | Статус в этом отчёте |
| --- | --- | --- |
| pnpm format:check | рантайм/CI | запускается после патча, результат фиксируется логом прогона |
| pnpm lint | рантайм/CI | запускается после патча, результат фиксируется логом прогона |
| pnpm typecheck | рантайм/CI | запускается после патча, результат фиксируется логом прогона |
| pnpm validate:site | рантайм/CI | запускается после патча, результат фиксируется логом прогона |
| pnpm build | рантайм/CI | запускается после патча, результат фиксируется логом прогона |
| pnpm quality:gate | рантайм/CI | агрегирует пять команд выше |

Статическая проверка выполнена только чтением файлов: git-команды, сборка и тесты проверяющим не запускались, поэтому отчёт не утверждает, что гейт пройден.

## Риски для гейта (статическая оценка)

- format:check покрывает .mdx и .ts/.tsx: длинные строки frontmatter — обычные YAML-строки, перенос по умолчанию не применяется (proseWrap preserve), новых отклонений в стиле не видно; в sitemap.ts константы перенесены так, чтобы укладываться в ширину печати.
- typecheck: page.tsx типизирует frontmatter отдельным типом, sitemap.ts возвращает MetadataRoute.Sitemap; импорты fs/path/matter в sitemap.ts задействованы, неиспользуемых импортов не видно.
- build: страница force-static читает MDX через fs на этапе генерации; файл content/localized-guides/ru/triple-threat.mdx присутствует, значит чтение при сборке не упадёт.

## Найденные проблемы

1. Не блокирует критерии, но требует решения владельца: src/app/sitemap.ts для новой ru-страницы вызывает languageAlternates(/guides/triple-threat), а эта функция строит alternate-URL для всех локалей из config/locale. Для страницы, существующей только на ru, это hreflang-обещания на несуществующие URL. Точный путь: src/app/sitemap.ts (функция languageAlternates и её вызов внутри ruTripleThreatPages). Варианты: ограничить alternates локалью ru и x-default либо зарегистрировать путь в LOCALIZED_GUIDE_PATHS, когда появятся другие локали.
2. Наблюдение: явные константы RU_TRIPLE_THREAT_PATH и RU_TRIPLE_THREAT_FILE плюс ветка ruTripleThreatPages — временный обход карты LOCALIZED_GUIDE_PATHS; при появлении второй такой страницы карту и исключения стоит обобщить, иначе они разъедутся. Путь: src/app/sitemap.ts.
3. Наблюдение: description из frontmatter дублируется видимым подзаголовком под H1 (тот же текст, что и meta description). Это шаблон localized-страницы, но текст длинный; при желании сократить. Путь: content/localized-guides/ru/triple-threat.mdx.
4. Ограничение ревью: карта localized-маршрутов (src/config/news-locales.ts) и общий localized-guide роут не входили в набор чтения, поэтому существование URL /ru/guides/guide/triple-threat-quest и /ru/guides/bosses/three-faced-puppet подтверждено косвенно (файлы есть, пути используются на нескольких страницах), а не по конфигурации роутинга.

## Итог

Все три критерия приёмки подтверждены статически, блокирующих дефектов не найдено. Открытые пункты: прогон pnpm quality:gate детерминированным рантаймом (результат фиксируется логом прогона) и, при желании владельца, сужение hreflang-альтернатов в src/app/sitemap.ts (проблема 1). Код и контент в рамках этой задачи не изменялись: правки возможны только в claim-путях их владельцев.
