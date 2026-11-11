import type { NewsLocale } from './news-locales';

export type LegendsLocale = 'en' | 'zh' | NewsLocale;

type Copy = {
  eyebrow: string;
  title: string;
  intro: string;
  languages: string;
  wallEyebrow: string;
  wallTitle: string;
  wallEmpty: string;
  highScore: string;
  scoreLabel: string;
  viewScreenshot: string;
  submitTitle: string;
  submitIntro: string;
  name: string;
  message: string;
  scoreOptional: string;
  proofLabel: string;
  submitting: string;
  submit: string;
  submitSuccess: string;
  wallUnavailable: string;
  submissionError: string;
  screenshotTooLarge: string;
  rankingTitle: string;
  rankingLabel: string;
  allTime: string;
  daily: string;
  rankingNote: string;
  nextReset: string;
  screenshot: string;
  rankingEmpty: string;
  previous: string;
  next: string;
  copyLink: string;
  linkCopied: string;
  shareLegends: string;
  shareArticle: string;
  copyFailed: string;
  apiErrors: Record<string, string>;
};

const enErrors = {
  'Community is not configured': 'The community is temporarily unavailable.',
  'Upload is too large': 'The upload is too large.',
  'Missing client address':
    'Your connection could not be checked. Try again later.',
  'Name or message length is invalid': 'Check the name and message length.',
  'Score is invalid': 'Enter a valid score.',
  'Content is not allowed': 'This message cannot be submitted.',
  'A score requires a screenshot': 'A score requires a game screenshot.',
  'Screenshot must be under 250 KB': 'The screenshot must be under 250 KB.',
  'Screenshot format is invalid': 'Use a PNG, JPEG, or WebP screenshot.',
  'Submission is unavailable': 'Submission is unavailable.',
  'Daily submission limit reached':
    'You have reached the 24-hour submission limit.',
  'Duplicate submission': 'This message was already submitted.',
};

export const LEGENDS_COPY: Record<LegendsLocale, Copy> = {
  en: {
    eyebrow: 'Community · Legends',
    title: 'Legends',
    intro:
      'Show your score or share your story. Scores are player-reported with screenshots; this fan site cannot verify them against game data.',
    languages: 'Legends languages',
    wallEyebrow: 'Message wall',
    wallTitle: 'Player message wall',
    wallEmpty: 'No approved messages yet. Be the first.',
    highScore: 'High-score spotlight',
    scoreLabel: 'Self-reported score',
    viewScreenshot: 'View screenshot',
    submitTitle: 'Leave your mark',
    submitIntro:
      'Just want to talk? Leave score and screenshot empty. To enter the ranks, add a numeric score and game screenshot. Up to three submissions per visitor in 24 hours; posts are reviewed before publication.',
    name: 'Name',
    message: 'Message',
    scoreOptional: 'Self-reported score (optional)',
    proofLabel:
      'Score screenshot (required with score, PNG/JPEG/WebP, ≤250 KB)',
    submitting: 'Submitting…',
    submit: 'Submit',
    submitSuccess: 'Submitted. It will appear after review.',
    wallUnavailable: 'Wall is temporarily unavailable.',
    submissionError: 'Submission failed. Please try again.',
    screenshotTooLarge: 'Screenshot is too large after compression.',
    rankingTitle: 'Legends rankings',
    rankingLabel: 'Rankings',
    allTime: 'All-time',
    daily: 'Daily',
    rankingNote:
      'The daily board resets at 20:00 Beijing time; up to Top 100. All scores are player-reported and unverified.',
    nextReset: 'Next reset',
    screenshot: 'Screenshot',
    rankingEmpty: 'No scores in this board yet.',
    previous: 'Previous',
    next: 'Next',
    copyLink: 'Copy link',
    linkCopied: 'Link copied',
    shareLegends: 'Share Legends',
    shareArticle: 'Share article',
    copyFailed: 'Copy failed. Copy the URL from the address bar.',
    apiErrors: enErrors,
  },
  zh: {
    eyebrow: '玩家社区 · 传奇',
    title: '传奇',
    intro:
      '展示你的战绩，也留下你的游玩故事。这里的成绩由玩家自报并附截图，本站未与游戏数据连接，无法验证成绩真实性。',
    languages: '传奇页语言',
    wallEyebrow: '玩家留言',
    wallTitle: '玩家留言墙',
    wallEmpty: '还没有通过审核的留言。欢迎成为第一位。',
    highScore: '高分展示',
    scoreLabel: '自报成绩',
    viewScreenshot: '查看截图',
    submitTitle: '留下你的足迹',
    submitIntro:
      '只想聊天？成绩和截图都可以留空。想上榜？填入数字成绩，并上传游戏截图。每位访客 24 小时最多提交 3 次，内容审核后公开。',
    name: '昵称',
    message: '留言',
    scoreOptional: '自报成绩（可选）',
    proofLabel: '成绩截图（填成绩时必需，PNG/JPEG/WebP，≤250 KB）',
    submitting: '提交中…',
    submit: '提交留言',
    submitSuccess: '已提交，审核通过后会出现在留言墙和榜单。',
    wallUnavailable: '留言墙暂时无法加载。',
    submissionError: '提交失败，请稍后再试。',
    screenshotTooLarge: '压缩后截图仍过大。',
    rankingTitle: '传奇榜',
    rankingLabel: '榜单',
    allTime: '历史总榜',
    daily: '每日榜',
    rankingNote:
      '每日榜按北京时间 20:00 切换榜期，最多展示前 100 名。成绩均为玩家自报，未经游戏验证。',
    nextReset: '下次切换',
    screenshot: '截图',
    rankingEmpty: '当前榜期暂无成绩。',
    previous: '上一页',
    next: '下一页',
    copyLink: '复制链接',
    linkCopied: '链接已复制',
    shareLegends: '分享传奇页',
    shareArticle: '分享文章',
    copyFailed: '复制失败，请从地址栏复制链接。',
    apiErrors: {
      'Community is not configured': '社区暂时不可用。',
      'Upload is too large': '上传文件过大。',
      'Missing client address': '暂时无法验证连接，请稍后再试。',
      'Name or message length is invalid': '请检查昵称和留言长度。',
      'Score is invalid': '请输入有效成绩。',
      'Content is not allowed': '这条留言无法提交。',
      'A score requires a screenshot': '填写成绩时需上传游戏截图。',
      'Screenshot must be under 250 KB': '截图须小于 250 KB。',
      'Screenshot format is invalid': '请使用 PNG、JPEG 或 WebP 截图。',
      'Submission is unavailable': '暂时无法提交。',
      'Daily submission limit reached': '已达到 24 小时内的提交上限。',
      'Duplicate submission': '这条留言已提交过。',
    },
  },
  de: {
    eyebrow: 'Community · Legenden',
    title: 'Legenden',
    intro:
      'Zeige deinen Punktestand oder erzähle von deinem Spiel. Ergebnisse werden von Spielern selbst mit Screenshot eingereicht; diese unabhängige Website kann sie nicht anhand der Spieldaten prüfen.',
    languages: 'Sprachen der Legendenseite',
    wallEyebrow: 'Nachrichten',
    wallTitle: 'Pinnwand der Spieler',
    wallEmpty: 'Noch keine freigegebenen Nachrichten. Schreibe die erste.',
    highScore: 'Top-Ergebnis',
    scoreLabel: 'Selbst gemeldete Punkte',
    viewScreenshot: 'Screenshot ansehen',
    submitTitle: 'Hinterlasse deine Nachricht',
    submitIntro:
      'Du möchtest nur schreiben? Punkte und Screenshot sind dann freiwillig. Für die Rangliste gib eine Zahl ein und lade einen Screenshot aus dem Spiel hoch. Pro Person sind drei Einsendungen in 24 Stunden möglich. Beiträge erscheinen erst nach Prüfung.',
    name: 'Name',
    message: 'Nachricht',
    scoreOptional: 'Selbst gemeldete Punkte (optional)',
    proofLabel:
      'Spiel-Screenshot (bei Punkten erforderlich, PNG/JPEG/WebP, max. 250 KB)',
    submitting: 'Wird gesendet…',
    submit: 'Absenden',
    submitSuccess: 'Eingereicht. Nach der Prüfung erscheint dein Beitrag.',
    wallUnavailable: 'Die Pinnwand ist vorübergehend nicht verfügbar.',
    submissionError: 'Senden fehlgeschlagen. Bitte versuche es erneut.',
    screenshotTooLarge:
      'Der Screenshot ist auch nach dem Komprimieren zu groß.',
    rankingTitle: 'Legenden-Rangliste',
    rankingLabel: 'Ranglisten',
    allTime: 'Gesamtwertung',
    daily: 'Tageswertung',
    rankingNote:
      'Die Tageswertung wechselt täglich um 20:00 Uhr Pekinger Zeit und zeigt bis zu 100 Plätze. Alle Ergebnisse sind ungeprüfte Angaben der Spieler.',
    nextReset: 'Nächster Wechsel',
    screenshot: 'Screenshot',
    rankingEmpty: 'Für diese Wertung gibt es noch keine Ergebnisse.',
    previous: 'Zurück',
    next: 'Weiter',
    copyLink: 'Link kopieren',
    linkCopied: 'Link kopiert',
    shareLegends: 'Legenden teilen',
    shareArticle: 'Artikel teilen',
    copyFailed:
      'Kopieren fehlgeschlagen. Bitte kopiere die Adresse aus der Adresszeile.',
    apiErrors: {
      'Community is not configured':
        'Die Community ist vorübergehend nicht verfügbar.',
      'Upload is too large': 'Die Datei ist zu groß.',
      'Missing client address':
        'Die Verbindung konnte nicht geprüft werden. Bitte versuche es später erneut.',
      'Name or message length is invalid':
        'Prüfe die Länge von Name und Nachricht.',
      'Score is invalid': 'Gib einen gültigen Punktestand ein.',
      'Content is not allowed': 'Diese Nachricht kann nicht gesendet werden.',
      'A score requires a screenshot':
        'Für einen Punktestand ist ein Spiel-Screenshot erforderlich.',
      'Screenshot must be under 250 KB':
        'Der Screenshot muss kleiner als 250 KB sein.',
      'Screenshot format is invalid':
        'Nutze einen Screenshot als PNG, JPEG oder WebP.',
      'Submission is unavailable': 'Eine Einsendung ist derzeit nicht möglich.',
      'Daily submission limit reached':
        'Das Limit von drei Einsendungen in 24 Stunden ist erreicht.',
      'Duplicate submission': 'Diese Nachricht wurde bereits eingereicht.',
    },
  },
  es: {
    eyebrow: 'Comunidad · Leyendas',
    title: 'Leyendas',
    intro:
      'Muestra tu puntuación o cuenta tu experiencia. Los jugadores declaran sus resultados y adjuntan capturas; este sitio independiente no puede verificarlos con los datos del juego.',
    languages: 'Idiomas de Leyendas',
    wallEyebrow: 'Mensajes',
    wallTitle: 'Muro de jugadores',
    wallEmpty: 'Aún no hay mensajes aprobados. Escribe el primero.',
    highScore: 'Puntuación destacada',
    scoreLabel: 'Puntuación declarada',
    viewScreenshot: 'Ver captura',
    submitTitle: 'Deja tu huella',
    submitIntro:
      '¿Solo quieres conversar? Puedes dejar vacíos la puntuación y la captura. Para entrar en la clasificación, indica una cifra y sube una captura del juego. Se admiten tres envíos por persona cada 24 horas. Los mensajes se revisan antes de publicarse.',
    name: 'Nombre',
    message: 'Mensaje',
    scoreOptional: 'Puntuación declarada (opcional)',
    proofLabel:
      'Captura del juego (obligatoria con puntuación, PNG/JPEG/WebP, máximo 250 KB)',
    submitting: 'Enviando…',
    submit: 'Enviar',
    submitSuccess: 'Enviado. Aparecerá tras la revisión.',
    wallUnavailable: 'El muro no está disponible temporalmente.',
    submissionError: 'No se pudo enviar. Inténtalo de nuevo.',
    screenshotTooLarge:
      'La captura sigue siendo demasiado grande tras comprimirla.',
    rankingTitle: 'Clasificación de Leyendas',
    rankingLabel: 'Clasificaciones',
    allTime: 'Histórica',
    daily: 'Diaria',
    rankingNote:
      'La clasificación diaria cambia a las 20:00, hora de Pekín, y muestra hasta 100 puestos. Todas las puntuaciones son declaraciones de los jugadores sin verificar.',
    nextReset: 'Próximo cambio',
    screenshot: 'Captura',
    rankingEmpty: 'Todavía no hay puntuaciones en esta clasificación.',
    previous: 'Anterior',
    next: 'Siguiente',
    copyLink: 'Copiar enlace',
    linkCopied: 'Enlace copiado',
    shareLegends: 'Compartir Leyendas',
    shareArticle: 'Compartir artículo',
    copyFailed:
      'No se pudo copiar. Copia el enlace desde la barra de direcciones.',
    apiErrors: {
      'Community is not configured':
        'La comunidad no está disponible temporalmente.',
      'Upload is too large': 'El archivo es demasiado grande.',
      'Missing client address':
        'No se pudo comprobar la conexión. Inténtalo más tarde.',
      'Name or message length is invalid':
        'Comprueba la longitud del nombre y del mensaje.',
      'Score is invalid': 'Introduce una puntuación válida.',
      'Content is not allowed': 'Este mensaje no se puede enviar.',
      'A score requires a screenshot':
        'Para publicar una puntuación hace falta una captura del juego.',
      'Screenshot must be under 250 KB':
        'La captura debe ocupar menos de 250 KB.',
      'Screenshot format is invalid': 'Usa una captura PNG, JPEG o WebP.',
      'Submission is unavailable': 'No se pueden enviar mensajes ahora.',
      'Daily submission limit reached':
        'Has alcanzado el límite de envíos en 24 horas.',
      'Duplicate submission': 'Este mensaje ya se había enviado.',
    },
  },
  pt: {
    eyebrow: 'Comunidade · Lendas',
    title: 'Lendas',
    intro:
      'Mostre sua pontuação ou conte sua experiência. As pontuações são informadas pelos jogadores com capturas de tela; este site independente não consegue verificá-las nos dados do jogo.',
    languages: 'Idiomas de Lendas',
    wallEyebrow: 'Mensagens',
    wallTitle: 'Mural dos jogadores',
    wallEmpty: 'Ainda não há mensagens aprovadas. Envie a primeira.',
    highScore: 'Pontuação em destaque',
    scoreLabel: 'Pontuação informada',
    viewScreenshot: 'Ver captura',
    submitTitle: 'Deixe sua marca',
    submitIntro:
      'Quer só conversar? Deixe a pontuação e a captura em branco. Para entrar no ranking, informe um número e envie uma captura do jogo. Cada pessoa pode fazer três envios em 24 horas. As mensagens são analisadas antes da publicação.',
    name: 'Nome',
    message: 'Mensagem',
    scoreOptional: 'Pontuação informada (opcional)',
    proofLabel:
      'Captura do jogo (obrigatória com pontuação, PNG/JPEG/WebP, até 250 KB)',
    submitting: 'Enviando…',
    submit: 'Enviar',
    submitSuccess: 'Enviado. A mensagem aparecerá após análise.',
    wallUnavailable: 'O mural está temporariamente indisponível.',
    submissionError: 'Falha no envio. Tente novamente.',
    screenshotTooLarge: 'A captura continua grande demais após a compressão.',
    rankingTitle: 'Ranking das Lendas',
    rankingLabel: 'Rankings',
    allTime: 'Geral',
    daily: 'Diário',
    rankingNote:
      'O ranking diário muda às 20h no horário de Pequim e mostra até 100 posições. Todas as pontuações são informadas pelos jogadores e não foram verificadas.',
    nextReset: 'Próxima virada',
    screenshot: 'Captura',
    rankingEmpty: 'Ainda não há pontuações neste ranking.',
    previous: 'Anterior',
    next: 'Próximo',
    copyLink: 'Copiar link',
    linkCopied: 'Link copiado',
    shareLegends: 'Compartilhar Lendas',
    shareArticle: 'Compartilhar artigo',
    copyFailed: 'Não foi possível copiar. Copie o link na barra de endereço.',
    apiErrors: {
      'Community is not configured':
        'A comunidade está temporariamente indisponível.',
      'Upload is too large': 'O arquivo é grande demais.',
      'Missing client address':
        'Não foi possível verificar a conexão. Tente mais tarde.',
      'Name or message length is invalid':
        'Confira o tamanho do nome e da mensagem.',
      'Score is invalid': 'Informe uma pontuação válida.',
      'Content is not allowed': 'Esta mensagem não pode ser enviada.',
      'A score requires a screenshot':
        'Para enviar uma pontuação, inclua uma captura do jogo.',
      'Screenshot must be under 250 KB': 'A captura deve ter menos de 250 KB.',
      'Screenshot format is invalid': 'Use uma captura PNG, JPEG ou WebP.',
      'Submission is unavailable': 'Não é possível enviar mensagens agora.',
      'Daily submission limit reached':
        'Você atingiu o limite de envios em 24 horas.',
      'Duplicate submission': 'Esta mensagem já foi enviada.',
    },
  },
  ru: {
    eyebrow: 'Сообщество · Легенды',
    title: 'Легенды',
    intro:
      'Покажите свой результат или расскажите о прохождении. Игроки сообщают результаты сами и прикладывают снимки экрана; этот независимый сайт не может сверить их с данными игры.',
    languages: 'Языки страницы «Легенды»',
    wallEyebrow: 'Сообщения',
    wallTitle: 'Стена игроков',
    wallEmpty: 'Одобренных сообщений пока нет. Оставьте первое.',
    highScore: 'Высокий результат',
    scoreLabel: 'Результат со слов игрока',
    viewScreenshot: 'Посмотреть снимок',
    submitTitle: 'Оставьте свой след',
    submitIntro:
      'Хотите просто написать? Поля результата и снимка можно оставить пустыми. Для участия в рейтинге укажите число и загрузите снимок из игры. Один посетитель может отправить не более трёх сообщений за 24 часа. Публикация — после проверки.',
    name: 'Имя',
    message: 'Сообщение',
    scoreOptional: 'Результат со слов игрока (необязательно)',
    proofLabel:
      'Снимок из игры (обязателен для рейтинга, PNG/JPEG/WebP, до 250 КБ)',
    submitting: 'Отправка…',
    submit: 'Отправить',
    submitSuccess: 'Отправлено. Сообщение появится после проверки.',
    wallUnavailable: 'Стена сообщений временно недоступна.',
    submissionError: 'Не удалось отправить. Попробуйте ещё раз.',
    screenshotTooLarge: 'Снимок остаётся слишком большим после сжатия.',
    rankingTitle: 'Рейтинг легенд',
    rankingLabel: 'Рейтинги',
    allTime: 'За всё время',
    daily: 'За день',
    rankingNote:
      'Дневной рейтинг обновляется в 20:00 по пекинскому времени и показывает до 100 мест. Все результаты указаны игроками и не проверены.',
    nextReset: 'Следующее обновление',
    screenshot: 'Снимок',
    rankingEmpty: 'В этом рейтинге пока нет результатов.',
    previous: 'Назад',
    next: 'Далее',
    copyLink: 'Копировать ссылку',
    linkCopied: 'Ссылка скопирована',
    shareLegends: 'Поделиться «Легендами»',
    shareArticle: 'Поделиться статьёй',
    copyFailed: 'Не удалось скопировать. Скопируйте ссылку из адресной строки.',
    apiErrors: {
      'Community is not configured': 'Сообщество временно недоступно.',
      'Upload is too large': 'Файл слишком велик.',
      'Missing client address':
        'Не удалось проверить соединение. Попробуйте позже.',
      'Name or message length is invalid': 'Проверьте длину имени и сообщения.',
      'Score is invalid': 'Введите корректный результат.',
      'Content is not allowed': 'Это сообщение нельзя отправить.',
      'A score requires a screenshot':
        'Для публикации результата нужен снимок из игры.',
      'Screenshot must be under 250 KB':
        'Размер снимка должен быть меньше 250 КБ.',
      'Screenshot format is invalid':
        'Загрузите снимок в формате PNG, JPEG или WebP.',
      'Submission is unavailable': 'Отправка сейчас недоступна.',
      'Daily submission limit reached': 'Достигнут лимит отправок за 24 часа.',
      'Duplicate submission': 'Это сообщение уже было отправлено.',
    },
  },
};

export function legendsCopy(locale: string): Copy {
  return LEGENDS_COPY[locale as LegendsLocale] ?? LEGENDS_COPY.en;
}
