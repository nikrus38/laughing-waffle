/* Генератор презентации «ФинТвин» к защите 21.12.2026.
   Палитра и шрифты — из брендбука Финуниверситета (стр. 16).
   Запуск: node docs/build-deck.js */
const path = require('path');
const PptxGenJS = require('pptxgenjs');
const { applyTheme } = require('C:/Users/Nikita/.config/opencode/skills/pptx/scripts/apply_theme.js');

const C = {
  navy: '16233F',
  navy2: '233E76',
  teal: '0198AF',
  mint: '4DC6C5',
  gold: 'D9A227',
  ink: '1E2A3A',
  muted: '5F6F7E',
  line: 'D8DFE8',
  light: 'F3F3F3',
  white: 'FFFFFF',
  softTeal: 'E4F3F5',
  softGold: 'FBF2DA',
  pale: 'F7F9FC',
};

const FONT = 'Open Sans';
const W = 13.333;
const H = 7.5;

const A = (p) => path.join(__dirname, '..', p);
const SHOT = (name) => A(`docs/screens/${name}`);

const pres = new PptxGenJS();
pres.layout = 'LAYOUT_WIDE';
pres.author = 'Никита Карамуллин';
pres.company = 'ФинТвин';
pres.subject = 'Университет 4.0: от цифрового следа к экосистеме смыслов';
pres.title = 'ФинТвин — Университет 4.0';

const THEME = {
  name: 'ФинТвин · брендбук',
  headFontFace: FONT,
  bodyFontFace: FONT,
  colors: {
    dk1: C.navy,
    lt1: C.white,
    dk2: C.ink,
    lt2: C.light,
    accent1: C.navy2,
    accent2: C.teal,
    accent3: C.mint,
    accent4: C.gold,
    accent5: C.muted,
    accent6: C.line,
    hlink: C.teal,
    folHlink: C.navy2,
  },
};

const S = pres.SchemeColor;

function pageNo(slide, n, dark = false) {
  slide.addText(String(n).padStart(2, '0'), {
    x: W - 1.05,
    y: H - 0.52,
    w: 0.5,
    h: 0.28,
    fontFace: FONT,
    fontSize: 10,
    color: dark ? '91A4BC' : '8C99A8',
    align: 'right',
    isTextBox: true,
    margin: 0,
  });
}

function footer(slide, n, dark = false) {
  slide.addText('ФинТвин · Университет 4.0', {
    x: 0.7,
    y: H - 0.52,
    w: 5,
    h: 0.28,
    fontFace: FONT,
    fontSize: 10,
    color: dark ? '91A4BC' : '8C99A8',
    isTextBox: true,
    margin: 0,
  });
  pageNo(slide, n, dark);
}

function titleBlock(slide, title, lead, dark = false) {
  slide.addText(title, {
    x: 0.7,
    y: 0.5,
    w: W - 1.5,
    h: 0.9,
    fontFace: FONT,
    fontSize: 30,
    bold: true,
    color: dark ? C.white : C.navy,
    valign: 'top',
    isTextBox: true,
    margin: 0,
    fit: 'shrink',
  });
  if (lead) {
    slide.addText(lead, {
      x: 0.7,
      y: 1.52,
      w: 11.2,
      h: 0.5,
      fontFace: FONT,
      fontSize: 13.5,
      color: dark ? 'C5D3E4' : C.muted,
      isTextBox: true,
      margin: 0,
      fit: 'shrink',
    });
  }
}

function shot(slide, file, opts) {
  const { x, y, w, h, border = true } = opts;
  if (border) {
    slide.addShape(pres.ShapeType.rect, {
      x: x - 0.03,
      y: y - 0.03,
      w: w + 0.06,
      h: h + 0.06,
      fill: { color: C.line },
      line: { color: C.line, width: 0.75 },
    });
  }
  slide.addImage({ path: SHOT(file), x, y, w, h });
}

function note(slide, text) {
  slide.addNotes(text);
}

/* ---------- 1. Титул ---------- */
{
  const s = pres.addSlide();
  s.background = { color: C.navy };

  s.addImage({ path: A('docs/deck-assets/logo-white.png'), x: 0.75, y: 0.62, w: 2.5, h: 0.8 });

  s.addText('ФинТвин', {
    x: 0.72,
    y: 2.05,
    w: 8,
    h: 1.0,
    fontFace: FONT,
    fontSize: 56,
    bold: true,
    color: C.white,
    isTextBox: true,
    margin: 0,
  });

  s.addText('Университет 4.0 в работающем приложении', {
    x: 0.75,
    y: 3.05,
    w: 10.5,
    h: 0.55,
    fontFace: FONT,
    fontSize: 24,
    color: C.mint,
    isTextBox: true,
    margin: 0,
  });

  s.addImage({ path: SHOT('deck2-site.png'), x: 8.55, y: 2.4, w: 4.05, h: 2.67 });

  s.addText(
    'Цифровой двойник студента, подбор задач партнёров, FinCoin за вклад и этика алгоритмов в одном продукте.',
    {
      x: 0.75,
      y: 3.78,
      w: 7.3,
      h: 0.9,
      fontFace: FONT,
      fontSize: 15.5,
      color: 'C9D6E5',
      lineSpacingMultiple: 1.35,
      isTextBox: true,
      margin: 0,
    },
  );

  s.addText('21 декабря 2026', {
    x: 0.75,
    y: 6.35,
    w: 4,
    h: 0.3,
    fontFace: FONT,
    fontSize: 13,
    color: 'A9BBD1',
    isTextBox: true,
    margin: 0,
  });

  s.addText('finunitwini.duckdns.org', {
    x: 8.3,
    y: 6.35,
    w: 4.3,
    h: 0.3,
    fontFace: FONT,
    fontSize: 13,
    color: C.mint,
    align: 'right',
    isTextBox: true,
    margin: 0,
  });

  note(
    s,
    'Здравствуйте. Мы команда проекта «ФинТвин»: модель Университета 4.0, собранная как рабочее приложение. За десять минут покажем диагностику, выбор траектории, цифрового двойника, подбор задач, FinCoin и этику алгоритмов. Всё, что увидите, открывается по ссылке на этом слайде.',
  );
}

/* ---------- 2. Диагностика ---------- */
{
  const s = pres.addSlide();
  s.background = { color: C.white };
  titleBlock(
    s,
    'Связка ломается на согласовании',
    'Вуз и поставщики: две цифры из задания и три причины разрыва.',
  );

  s.addText('34,7%', {
    x: 0.7,
    y: 2.0,
    w: 3.2,
    h: 0.95,
    fontFace: FONT,
    fontSize: 54,
    bold: true,
    color: C.navy2,
    isTextBox: true,
    margin: 0,
  });
  s.addText('кооперация вузов с индустрией', {
    x: 0.72,
    y: 3.08,
    w: 3.1,
    h: 0.5,
    fontFace: FONT,
    fontSize: 12.5,
    color: C.muted,
    isTextBox: true,
    margin: 0,
  });

  s.addText('55%', {
    x: 0.7,
    y: 3.6,
    w: 3.2,
    h: 0.95,
    fontFace: FONT,
    fontSize: 54,
    bold: true,
    color: C.teal,
    isTextBox: true,
    margin: 0,
  });
  s.addText('кооперация с поставщиками', {
    x: 0.72,
    y: 4.68,
    w: 3.1,
    h: 0.5,
    fontFace: FONT,
    fontSize: 12.5,
    color: C.muted,
    isTextBox: true,
    margin: 0,
  });

  s.addText('Источник: исходные данные задания', {
    x: 0.7,
    y: 5.55,
    w: 4.2,
    h: 0.3,
    fontFace: FONT,
    fontSize: 10.5,
    italic: true,
    color: '8C99A8',
    isTextBox: true,
    margin: 0,
  });

  const barriers = [
    [
      'Административные',
      'Согласование задачи идёт через деканат и юридический отдел, а не через платформу.',
    ],
    [
      'Информационные',
      'Портфолио студента живёт в одном месте, запрос партнёра в другом, общего языка нет.',
    ],
    [
      'Культурные',
      'Партнёр не видит, зачем ему первый курс, а студент не видит реальной задачи.',
    ],
  ];

  barriers.forEach(([head, text], i) => {
    const y = 2.15 + i * 1.42;
    s.addText(head, {
      x: 5.0,
      y,
      w: 7.5,
      h: 0.35,
      fontFace: FONT,
      fontSize: 15.5,
      bold: true,
      color: C.ink,
      isTextBox: true,
      margin: 0,
    });
    s.addText(text, {
      x: 5.0,
      y: y + 0.4,
      w: 7.4,
      h: 0.62,
      fontFace: FONT,
      fontSize: 12.5,
      color: C.muted,
      lineSpacingMultiple: 1.25,
      isTextBox: true,
      margin: 0,
    });
    if (i < barriers.length - 1) {
      s.addShape(pres.ShapeType.line, {
        x: 5.0,
        y: y + 1.2,
        w: 7.4,
        h: 0,
        line: { color: C.line, width: 0.75 },
      });
    }
  });

  s.addText('Интенсивность барьеров — экспертная оценка команды, не результат исследования.', {
    x: 5.0,
    y: 6.2,
    w: 7.4,
    h: 0.3,
    fontFace: FONT,
    fontSize: 10.5,
    color: '8C99A8',
    isTextBox: true,
    margin: 0,
  });

  footer(s, 2);
  note(
    s,
    'Задание даёт две цифры: 34,7 процента вузов работают с индустрией, 55 процентов работают с поставщиками. Разрыв почти в два раза. Причины мы разложили на три группы: административные, информационные и культурные. Интенсивность барьеров на следующем слайде — наша экспертная оценка, мы это подписываем честно.',
  );
}

/* ---------- 3. Шесть этапов ---------- */
{
  const s = pres.addSlide();
  s.background = { color: C.white };
  titleBlock(
    s,
    'Шесть этапов задания живут в одном продукте',
    'Каждый этап закрыт конкретным экраном, а не текстом в отчёте.',
  );

  const items = [
    ['01', 'Диагностика', 'Тепловая карта барьеров, потоки данных, прогноз навыков.', 'ic-chart-teal.png'],
    ['02', 'Траектория', 'Сравнение А, Б, В и обоснование выбора В.', 'ic-target-teal.png'],
    ['03', 'Технический каркас', 'Двойник, радар патентов, декомпозиция задач.', 'ic-layers-teal.png'],
    ['04', 'FinCoin', 'Кошелёк, суммы за вклад, хеш-цепочка реестра.', 'ic-wallet-gold.png'],
    ['05', 'Этика ИИ', 'Правила ценностей и журнал решений алгоритма.', 'ic-shield-teal.png'],
    ['06', 'Сборка', 'Один интерфейс, три демо-сценария, режим защиты.', 'ic-play-teal.png'],
  ];

  items.forEach(([num, head, text, icon], i) => {
    const col = i % 3;
    const row = Math.floor(i / 3);
    const x = 0.7 + col * 4.05;
    const y = 2.1 + row * 2.05;

    s.addImage({ path: A(`docs/deck-assets/${icon}`), x, y: y + 0.02, w: 0.42, h: 0.42 });

    s.addText(num, {
      x: x + 0.55,
      y,
      w: 0.55,
      h: 0.25,
      fontFace: FONT,
      fontSize: 10,
      bold: true,
      color: C.teal,
      isTextBox: true,
      margin: 0,
    });
    s.addText(head, {
      x: x + 0.55,
      y: y + 0.24,
      w: 3.3,
      h: 0.4,
      fontFace: FONT,
      fontSize: 16,
      bold: true,
      color: C.navy,
      isTextBox: true,
      margin: 0,
    });
    s.addText(text, {
      x: x + 0.55,
      y: y + 0.7,
      w: 3.25,
      h: 0.9,
      fontFace: FONT,
      fontSize: 12.5,
      color: C.muted,
      lineSpacingMultiple: 1.3,
      isTextBox: true,
      margin: 0,
    });
  });

  footer(s, 3);
  note(
    s,
    'Шесть этапов из задания не разбросаны по документам, а собраны в приложении. Диагностика — это вкладка с тепловой картой и потоками данных. Траектория — сравнение трёх сценариев. Технический каркас — двойник, патенты и декомпозиция. FinCoin — кошелёк с реестром. Этика — правила и журнал. Сборка — главный экран и сценарии защиты.',
  );
}

/* ---------- 4. Траектория В ---------- */
{
  const s = pres.addSlide();
  s.background = { color: C.navy };
  titleBlock(
    s,
    'Выбрали В: единый день вместо пяти сервисов',
    'Траектория «Сингулярность кампуса» ставит бесшовность выше отдельных функций.',
    true,
  );

  const points = [
    ['Единая лента дня', 'Пара, проектная встреча и консультация наставника стоят в одном расписании.'],
    ['Задача на семестр', 'Запрос партнёра идёт через курсы, а не живёт отдельным конкурсом.'],
    ['Кампус с наставниками', 'Старшекурсник ведёт модуль и получает FinCoin за вклад в чужое обучение.'],
  ];

  points.forEach(([head, text], i) => {
    const y = 2.15 + i * 1.42;
    s.addText(head, {
      x: 0.75,
      y,
      w: 6.2,
      h: 0.4,
      fontFace: FONT,
      fontSize: 17,
      bold: true,
      color: C.white,
      isTextBox: true,
      margin: 0,
    });
    s.addText(text, {
      x: 0.75,
      y: y + 0.42,
      w: 6.0,
      h: 0.7,
      fontFace: FONT,
      fontSize: 13,
      color: 'C5D3E4',
      lineSpacingMultiple: 1.3,
      isTextBox: true,
      margin: 0,
    });
  });

  s.addText('67', {
    x: 8.0,
    y: 2.25,
    w: 3.6,
    h: 1.7,
    fontFace: FONT,
    fontSize: 96,
    bold: true,
    color: C.mint,
    align: 'center',
    isTextBox: true,
    margin: 0,
  });
  s.addText('из 100', {
    x: 8.0,
    y: 3.85,
    w: 3.6,
    h: 0.4,
    fontFace: FONT,
    fontSize: 16,
    color: 'C5D3E4',
    align: 'center',
    isTextBox: true,
    margin: 0,
  });
  s.addText('Индекс бесшовности в демо. Растёт, когда действия дня связаны одной задачей.', {
    x: 7.6,
    y: 4.35,
    w: 4.4,
    h: 0.8,
    fontFace: FONT,
    fontSize: 12,
    color: 'A9BBD1',
    align: 'center',
    lineSpacingMultiple: 1.3,
    isTextBox: true,
    margin: 0,
  });

  footer(s, 4, true);
  note(
    s,
    'Из трёх траекторий мы выбрали В. Для нас главная метрика — не число функций, а бесшовность: насколько лекция, проект и стажировка складываются в один день. На главной есть индекс от нуля до ста, в демо он считается по связанным действиям. 67 — это пример значения, в приложении оно живое.',
  );
}

/* ---------- 5. Двойник ---------- */
{
  const s = pres.addSlide();
  s.background = { color: C.white };
  titleBlock(
    s,
    'Двойник показывает навыки, а не средний балл',
    'Восемь компетенций, текущий уровень и цель. Средний балл в модели не участвует.',
  );

  const bullets = [
    ['Радар из восьми осей', 'Данные, код, финансы, коммуникация, исследование, бизнес, ИИ, лидерство.'],
    ['Зона ближайшего развития', 'Разрыв от 10 до 35 пунктов: задачи и модули подбираются под него.'],
    ['Ошибки тоже вклад', 'Разбор ошибок улучшает курс, студент получает 20 FinCoin.'],
  ];

  bullets.forEach(([head, text], i) => {
    const y = 2.1 + i * 1.5;
    s.addText(head, {
      x: 0.7,
      y,
      w: 4.3,
      h: 0.38,
      fontFace: FONT,
      fontSize: 15,
      bold: true,
      color: C.navy,
      isTextBox: true,
      margin: 0,
    });
    s.addText(text, {
      x: 0.7,
      y: y + 0.4,
      w: 4.2,
      h: 0.75,
      fontFace: FONT,
      fontSize: 12,
      color: C.muted,
      lineSpacingMultiple: 1.3,
      isTextBox: true,
      margin: 0,
    });
  });

  shot(s, 'deck2-twin.png', { x: 5.6, y: 2.2, w: 6.95, h: 4.58 });

  footer(s, 5);
  note(
    s,
    'Цифровой двойник видит компетенции, а не оценки. Слева на экране радар: сплошная линия — текущий уровень, пунктир — цель. Система ищет разрыв от десяти до тридцати пяти пунктов и предлагает модули именно оттуда. Если студент ошибается в микромодуле, ошибки помогают улучшить курс, и это отдельно оплачивается двадцатью FinCoin.',
  );
}

/* ---------- 6. Матчинг ---------- */
{
  const s = pres.addSlide();
  s.background = { color: C.white };
  titleBlock(
    s,
    'ИИ-сват объясняет каждый процент',
    'Четыре фактора с весами. Пол, возраст, происхождение и средний балл в формуле отсутствуют.',
  );

  const rows = [
    ['40%', 'совпадение навыков', 'min(уровень / требование, 1) по каждой компетенции'],
    ['30%', 'зона роста', 'разрыв 5–25 пунктов значит, что задача чему-то научит'],
    ['20%', 'интересы', 'пересечение тегов профиля и задачи'],
    ['10%', 'нагрузка', 'срок задачи против свободных часов в неделю'],
  ];

  rows.forEach(([pct, head, text], i) => {
    const y = 2.0 + i * 0.95;
    s.addText(pct, {
      x: 0.7,
      y,
      w: 1.1,
      h: 0.4,
      fontFace: FONT,
      fontSize: 19,
      bold: true,
      color: C.teal,
      isTextBox: true,
      margin: 0,
    });
    s.addText(head, {
      x: 1.85,
      y: y + 0.02,
      w: 3.4,
      h: 0.32,
      fontFace: FONT,
      fontSize: 13.5,
      bold: true,
      color: C.ink,
      isTextBox: true,
      margin: 0,
    });
    s.addText(text, {
      x: 1.85,
      y: y + 0.34,
      w: 3.4,
      h: 0.4,
      fontFace: FONT,
      fontSize: 10.5,
      color: C.muted,
      isTextBox: true,
      margin: 0,
    });
  });

  s.addText('Правило MATCH-001', {
    x: 0.7,
    y: 5.95,
    w: 3,
    h: 0.3,
    fontFace: FONT,
    fontSize: 11,
    bold: true,
    color: C.navy2,
    isTextBox: true,
    margin: 0,
  });
  s.addText('в первой тройке всегда есть задача на вырост, даже если она даёт меньший процент.', {
    x: 0.7,
    y: 6.22,
    w: 4.5,
    h: 0.55,
    fontFace: FONT,
    fontSize: 11,
    color: C.muted,
    lineSpacingMultiple: 1.25,
    isTextBox: true,
    margin: 0,
  });

  shot(s, 'deck2-matcher.png', { x: 5.6, y: 2.2, w: 6.95, h: 4.58 });

  footer(s, 6);
  note(
    s,
    'Процент совпадения не магия: сорок процентов даёт совпадение навыков, тридцать зона роста, двадцать интересы и десять нагрузка. Всё это видно на карточке по кнопке «Почему так?». Правило MATCH-001 не даёт витрине превратиться в список лёгких задач: одна задача на вырост в первой тройке есть всегда.',
  );
}

/* ---------- 7. Партнёр ---------- */
{
  const s = pres.addSlide();
  s.background = { color: C.white };
  titleBlock(
    s,
    'Запрос партнёра разворачивается в траекторию',
    'Одна задача превращается в учебные кейсы для разных курсов без ручной работы методистов.',
  );

  const steps = [
    ['1', 'Публикация', 'Партнёр описывает задачу и требования к навыкам.'],
    ['2', 'Декомпозиция', 'Платформа раскладывает её на 4–6 кейсов по курсам.'],
    ['3', 'Отклики', 'Студенты откликаются, партнёр ведёт воронку.'],
    ['4', 'Результат', 'Решение валидируется, FinCoin начисляется после проверки.'],
  ];

  steps.forEach(([n, head, text], i) => {
    const y = 2.05 + i * 1.0;
    s.addText(n, {
      x: 0.7,
      y,
      w: 0.4,
      h: 0.4,
      fontFace: FONT,
      fontSize: 15,
      bold: true,
      color: C.teal,
      isTextBox: true,
      margin: 0,
    });
    s.addText(head, {
      x: 1.25,
      y: y + 0.02,
      w: 3.3,
      h: 0.34,
      fontFace: FONT,
      fontSize: 14,
      bold: true,
      color: C.navy,
      isTextBox: true,
      margin: 0,
    });
    s.addText(text, {
      x: 1.25,
      y: y + 0.38,
      w: 3.3,
      h: 0.6,
      fontFace: FONT,
      fontSize: 11,
      color: C.muted,
      lineSpacingMultiple: 1.25,
      isTextBox: true,
      margin: 0,
    });
  });

  s.addText('Партнёр не учится и не получает FinCoin: у него свой аккаунт и воронка.', {
    x: 0.7,
    y: 6.18,
    w: 5,
    h: 0.3,
    fontFace: FONT,
    fontSize: 10.5,
    italic: true,
    color: '8C99A8',
    isTextBox: true,
    margin: 0,
  });

  shot(s, 'deck2-partner.png', { x: 5.75, y: 2.2, w: 6.8, h: 4.49 });

  footer(s, 7);
  note(
    s,
    'Партнёр публикует задачу, платформа раскладывает её на кейсы для первого-четвёртого курса. Дальше студенты откликаются, партнёр видит воронку и сильные стороны. Важная деталь: партнёр не учится и не получает FinCoin, у него отдельный аккаунт. Это снимает конфликт ролей.',
  );
}

/* ---------- 8. FinCoin ---------- */
{
  const s = pres.addSlide();
  s.background = { color: C.white };
  titleBlock(
    s,
    'FinCoin начисляется за вклад',
    'Суммы взяты из задания. Реестр хранит цепочку хешей, лимиты ограничивают накрутку.',
  );

  const sums = [
    ['20', 'данные ИИ'],
    ['100', 'Data Challenge'],
    ['50', 'наставничество'],
    ['40', 'аномалия'],
    ['150', 'рыночная ценность'],
    ['70', 'экспорт знаний'],
  ];

  sums.forEach(([amount, label], i) => {
    const col = i % 2;
    const row = Math.floor(i / 2);
    const x = 0.7 + col * 2.5;
    const y = 2.2 + row * 1.0;
    s.addText(`+${amount}`, {
      x,
      y,
      w: 0.95,
      h: 0.4,
      fontFace: FONT,
      fontSize: 18,
      bold: true,
      color: C.gold,
      isTextBox: true,
      margin: 0,
    });
    s.addText(label, {
      x: x + 0.95,
      y,
      w: 1.6,
      h: 0.5,
      fontFace: FONT,
      fontSize: 10.5,
      color: C.muted,
      lineSpacingMultiple: 1.15,
      isTextBox: true,
      margin: 0,
    });
  });

  s.addText('Хеш-цепочка', {
    x: 0.7,
    y: 5.6,
    w: 4.4,
    h: 0.3,
    fontFace: FONT,
    fontSize: 11,
    bold: true,
    color: C.navy2,
    isTextBox: true,
    margin: 0,
  });
  s.addText('каждая запись хранит хеш предыдущей, подмена ломает цепочку.', {
    x: 0.7,
    y: 5.86,
    w: 4.4,
    h: 0.55,
    fontFace: FONT,
    fontSize: 10.5,
    color: C.muted,
    lineSpacingMultiple: 1.25,
    isTextBox: true,
    margin: 0,
  });

  shot(s, 'deck2-wallet.png', { x: 5.85, y: 2.2, w: 6.75, h: 4.45 });

  footer(s, 8);
  note(
    s,
    'Шесть сумм взяты дословно из задания: двадцать, сто, пятьдесят, сорок, сто пятьдесят и семьдесят. Кошелёк показывает, за что именно начислено, хранит цепочку хешей и проверяет её по кнопке. Дневные лимиты и уникальные основания не дают нафармить баллы активностью.',
  );
}

/* ---------- 9. Этика ---------- */
{
  const s = pres.addSlide();
  s.background = { color: C.white };
  titleBlock(
    s,
    'Ценности работают как правила',
    'У каждого правила есть идентификатор, проверка в коде и запись в журнале решений.',
  );

  const rules = [
    ['MATCH-001', 'Первенство', 'в первой тройке есть задача на вырост.'],
    ['WALLET-001', 'Духовное выше материального', 'рекомендации ранжируются по развитию, не по награде.'],
    ['LEDGER-001', 'Порядочность', 'автор идеи и модуля зафиксирован, дубли отклоняются.'],
    ['EXPORT-001', 'Патриотизм', 'экспорт знаний по истории финансовой инженерии поощряется.'],
  ];

  rules.forEach(([id, value, text], i) => {
    const y = 2.15 + i * 1.0;
    s.addText(id, {
      x: 0.7,
      y,
      w: 1.45,
      h: 0.3,
      fontFace: FONT,
      fontSize: 10.5,
      bold: true,
      color: C.navy2,
      isTextBox: true,
      margin: 0,
    });
    s.addText(value, {
      x: 2.2,
      y: y - 0.02,
      w: 3.0,
      h: 0.32,
      fontFace: FONT,
      fontSize: 12.5,
      bold: true,
      color: C.ink,
      isTextBox: true,
      margin: 0,
    });
    s.addText(text, {
      x: 2.2,
      y: y + 0.3,
      w: 2.95,
      h: 0.5,
      fontFace: FONT,
      fontSize: 10,
      color: C.muted,
      lineSpacingMultiple: 1.2,
      isTextBox: true,
      margin: 0,
    });
  });

  s.addText('Официальные формулировки ценностей не переданы: там, где текста нет, интерфейс пишет «текст уточняется».', {
    x: 0.7,
    y: 6.25,
    w: 4.8,
    h: 0.6,
    fontFace: FONT,
    fontSize: 9.5,
    color: '8C99A8',
    lineSpacingMultiple: 1.25,
    isTextBox: true,
    margin: 0,
  });

  shot(s, 'deck2-ethics.png', { x: 5.85, y: 2.2, w: 6.75, h: 4.45 });

  footer(s, 9);
  note(
    s,
    'Этика у нас не раздел с текстом, а работающий фильтр. Вот четыре правила с идентификаторами: первенство, приоритет духовного, порядочность и патриотизм. Каждое срабатывание попадает в журнал: что рассматривали, что отклонили и почему. Официальных формулировок ценностей нам не передали, поэтому в интерфейсе честно написано «текст уточняется».',
  );
}

/* ---------- 10. Архитектура ---------- */
{
  const s = pres.addSlide();
  s.background = { color: C.white };
  titleBlock(
    s,
    'Правила считает сервер',
    'Клиент показывает результат, но не может его пересчитать в свою пользу.',
  );

  const blocks = [
    ['Клиент', 'React, PWA, Telegram Mini App', 0.7],
    ['API', 'Django и DRF, сессии и CSRF', 4.85],
    ['Данные', 'PostgreSQL, цепочка SHA-256', 9.0],
  ];

  blocks.forEach(([head, text, x], i) => {
    s.addShape(pres.ShapeType.roundRect, {
      x,
      y: 2.15,
      w: 3.3,
      h: 1.25,
      rectRadius: 0.12,
      fill: { color: i === 1 ? C.softTeal : C.light },
      line: { color: C.line, width: 0.75 },
    });
    s.addText(head, {
      x: x + 0.22,
      y: 2.35,
      w: 2.9,
      h: 0.35,
      fontFace: FONT,
      fontSize: 15,
      bold: true,
      color: C.navy,
      isTextBox: true,
      margin: 0,
    });
    s.addText(text, {
      x: x + 0.22,
      y: 2.75,
      w: 2.9,
      h: 0.45,
      fontFace: FONT,
      fontSize: 11,
      color: C.muted,
      isTextBox: true,
      margin: 0,
    });
    if (i < 2) {
      s.addShape(pres.ShapeType.line, {
        x: x + 3.3,
        y: 2.77,
        w: 0.85,
        h: 0,
        line: { color: C.teal, width: 1.25 },
      });
    }
  });

  const stats = [
    ['124', 'теста API'],
    ['36', 'тестов фронтенда'],
    ['22', 'e2e-сценария'],
    ['21', 'эндпоинт'],
    ['132 КБ', 'бандл в gzip'],
  ];

  stats.forEach(([num, label], i) => {
    const x = 0.7 + i * 2.44;
    s.addText(num, {
      x,
      y: 4.25,
      w: 2.2,
      h: 0.62,
      fontFace: FONT,
      fontSize: 28,
      bold: true,
      color: C.navy2,
      isTextBox: true,
      margin: 0,
    });
    s.addText(label, {
      x,
      y: 4.88,
      w: 2.2,
      h: 0.5,
      fontFace: FONT,
      fontSize: 11,
      color: C.muted,
      lineSpacingMultiple: 1.15,
      isTextBox: true,
      margin: 0,
    });
  });

  s.addText(
    'Демо-режим повторяет те же правила на сервере: одинаковый вход даёт одинаковый ответ, поэтому защита воспроизводима.',
    {
      x: 0.7,
      y: 5.75,
      w: 11.6,
      h: 0.6,
      fontFace: FONT,
      fontSize: 12.5,
      color: C.muted,
      lineSpacingMultiple: 1.3,
      isTextBox: true,
      margin: 0,
    },
  );

  footer(s, 10);
  note(
    s,
    'Клиент на React, API на Django и DRF, данные в PostgreSQL. Матчинг, лимиты FinCoin, цепочка хешей и этический фильтр считаются на сервере, поэтому демо нельзя накрутить через консоль браузера. Цифры по проекту: сто двадцать четыре теста API, тридцать шесть фронтенда, двадцать два e2e, двадцать один эндпоинт, сто тридцать два килобайта в gzip.',
  );
}

/* ---------- 11. Что получает каждая сторона ---------- */
{
  const s = pres.addSlide();
  s.background = { color: C.white };
  titleBlock(
    s,
    'Что получает каждая сторона',
    'Один продукт закрывает три разных интереса, и это видно на одном экране.',
  );

  const cols = [
    ['Студенту', ['Задачи с объяснением, почему они подходят.', 'Видимый рост навыков вместо среднего балла.', 'FinCoin за вклад и понятный путь до первой работы.']],
    ['Вузу', ['Связь с индустрией без ручной переписки.', 'Данные о компетенциях и спросе.', 'Этические правила, которые можно проверить.']],
    ['Партнёру', ['Готовые кейсы из одного запроса.', 'Воронка откликов и сильные стороны студентов.', 'Результат задачи, проверенный платформой.']],
  ];

  cols.forEach(([head, items], i) => {
    const x = 0.7 + i * 4.05;
    s.addText(head, {
      x,
      y: 2.2,
      w: 3.6,
      h: 0.4,
      fontFace: FONT,
      fontSize: 17,
      bold: true,
      color: C.navy,
      isTextBox: true,
      margin: 0,
    });

    items.forEach((text, j) => {
      s.addText(text, {
        x,
        y: 2.8 + j * 1.05,
        w: 3.75,
        h: 0.8,
        fontFace: FONT,
        fontSize: 12,
        color: C.ink,
        lineSpacingMultiple: 1.3,
        isTextBox: true,
        margin: 0,
      });
    });
  });

  s.addText(
    'К этому добавляются каналы: Telegram-бот привязывается к аккаунту, письма уходят с notifications@, у API есть отдельный сайт со статусом, гости оставляют отзывы без регистрации.',
    {
      x: 0.7,
      y: 6.05,
      w: 11.6,
      h: 0.85,
      fontFace: FONT,
      fontSize: 11.5,
      color: C.muted,
      lineSpacingMultiple: 1.35,
      isTextBox: true,
      margin: 0,
    },
  );

  footer(s, 11);
  note(
    s,
    'Студент получает задачи и видимый рост, вуз — связь с индустрией и данные, партнёр — готовые кейсы и воронку. За последний месяц мы добавили каналы: Telegram-бот привязывается к аккаунту, письма уходят с адреса университетского домена, документация API живёт на отдельном сайте, а гости могут оставить отзыв без регистрации.',
  );
}

/* ---------- 12. Демо ---------- */
{
  const s = pres.addSlide();
  s.background = { color: C.navy };

  s.addText('Демо за три минуты', {
    x: 0.75,
    y: 0.6,
    w: 8,
    h: 0.8,
    fontFace: FONT,
    fontSize: 32,
    bold: true,
    color: C.white,
    isTextBox: true,
    margin: 0,
  });

  s.addText('finunitwini.duckdns.org', {
    x: 0.75,
    y: 1.38,
    w: 8,
    h: 0.4,
    fontFace: FONT,
    fontSize: 18,
    color: C.mint,
    isTextBox: true,
    margin: 0,
  });

  const steps = [
    ['1', 'Матч', 'Откликнитесь на задачу с пометкой «на вырост».'],
    ['2', 'Двойник', 'Пройдите микромодуль и посмотрите, как вырос радар.'],
    ['3', 'Кошелёк', 'Проверьте цепочку хешей и лимиты.'],
    ['4', 'Этика', 'Откройте журнал и кнопку «Почему так?».'],
  ];

  steps.forEach(([n, head, text], i) => {
    const y = 2.15 + i * 1.02;
    s.addText(n, {
      x: 0.75,
      y,
      w: 0.4,
      h: 0.35,
      fontFace: FONT,
      fontSize: 13,
      bold: true,
      color: C.mint,
      isTextBox: true,
      margin: 0,
    });
    s.addText(head, {
      x: 1.3,
      y: y - 0.02,
      w: 2.0,
      h: 0.3,
      fontFace: FONT,
      fontSize: 13,
      bold: true,
      color: C.white,
      isTextBox: true,
      margin: 0,
    });
    s.addText(text, {
      x: 2.7,
      y: y - 0.02,
      w: 4.8,
      h: 0.55,
      fontFace: FONT,
      fontSize: 10.5,
      color: 'C5D3E4',
      lineSpacingMultiple: 1.2,
      isTextBox: true,
      margin: 0,
    });
  });

  s.addImage({ path: A('docs/deck-assets/qr-app.png'), x: 9.55, y: 1.95, w: 2.35, h: 2.35 });

  s.addText('Логины', {
    x: 9.55,
    y: 4.55,
    w: 3.0,
    h: 0.3,
    fontFace: FONT,
    fontSize: 11,
    bold: true,
    color: C.mint,
    isTextBox: true,
    margin: 0,
  });
  s.addText('demo / fintwin2026\npartner / fintwin2026', {
    x: 9.55,
    y: 4.85,
    w: 3.2,
    h: 0.7,
    fontFace: FONT,
    fontSize: 11,
    color: 'C5D3E4',
    lineSpacingMultiple: 1.35,
    isTextBox: true,
    margin: 0,
  });

  s.addText('Сбросить демо: профиль → «Сбросить демо»', {
    x: 0.75,
    y: 6.55,
    w: 8,
    h: 0.3,
    fontFace: FONT,
    fontSize: 11,
    color: 'A9BBD1',
    isTextBox: true,
    margin: 0,
  });

  note(
    s,
    'Ссылка и QR ведут на консоль. Логины demo и partner, пароль fintwin2026. За три минуты: отклик на задачу на вырост, микромодуль, кошелёк с проверкой цепочки и журнал этики. Сброс демо находится в профиле, состояние возвращается к исходному.',
  );
}

const out = path.join(__dirname, 'fintwin-deck.pptx');
pres
  .writeFile({ fileName: out })
  .then(async () => {
    await applyTheme(out, THEME);
    console.log('written', out);
  })
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
