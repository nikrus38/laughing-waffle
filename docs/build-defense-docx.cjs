/* Генератор Word-файла «План защиты сайта» для команды из 4 человек.
   Запуск: node docs/build-defense-docx.cjs */
const path = require('path');
const {
  Document,
  Packer,
  Paragraph,
  TextRun,
  Table,
  TableRow,
  TableCell,
  WidthType,
  AlignmentType,
  HeadingLevel,
  LevelFormat,
  BorderStyle,
  ShadingType,
} = require('docx');

const FONT = 'Open Sans';
const NAVY = '233E76';
const INK = '1E2A3A';
const MUTED = '5F6F7E';
const LINE = 'D8DFE8';
const SOFT = 'F3F6FA';
const MINT = '0198AF';

const A4 = { width: 11906, height: 16838 };
const MARGIN = 1134; // 2 см
const CONTENT = A4.width - MARGIN * 2; // 9638

function run(text, opts = {}) {
  return new TextRun({ text, font: FONT, size: 22, color: INK, ...opts });
}

function p(children, opts = {}) {
  return new Paragraph({ children: Array.isArray(children) ? children : [children], ...opts });
}

function heading1(text) {
  return new Paragraph({
    heading: HeadingLevel.HEADING_1,
    children: [run(text, { size: 28, bold: true, color: NAVY })],
    spacing: { before: 320, after: 140 },
    keepNext: true,
  });
}

function heading2(text) {
  return new Paragraph({
    heading: HeadingLevel.HEADING_2,
    children: [run(text, { size: 24, bold: true, color: INK })],
    spacing: { before: 240, after: 100 },
    keepNext: true,
  });
}

// Абзац-реплика: кто говорит и что говорить.
function say(text) {
  return p([run('Говорим: ', { bold: true, color: MUTED }), run('«' + text + '»', { italics: true })], {
    spacing: { after: 120 },
    indent: { left: 284 },
  });
}

// Абзац-действие: что нажимать.
function act(text) {
  return p([run('Делаем: ', { bold: true, color: MUTED }), run(text)], {
    spacing: { after: 80 },
    indent: { left: 284 },
  });
}

function note(text) {
  return p([run(text, { size: 20, color: MUTED })], { spacing: { after: 160 }, indent: { left: 284 } });
}

function bullet(text) {
  return new Paragraph({
    children: [run(text)],
    numbering: { reference: 'checklist', level: 0 },
    spacing: { after: 60 },
  });
}

function cell(children, width, opts = {}) {
  return new TableCell({
    children: Array.isArray(children) ? children : [children],
    width: { size: width, type: WidthType.DXA },
    margins: { top: 80, bottom: 80, left: 120, right: 120 },
    ...opts,
  });
}

function cellText(text, width, opts = {}) {
  return cell(p([run(text, opts.run || {})]), width, opts);
}

function makeTable(rows, widths) {
  return new Table({
    columnWidths: widths,
    width: { size: CONTENT, type: WidthType.DXA },
    rows: rows.map(
      (cells) =>
        new TableRow({
          children: cells.map((c, i) => c),
        }),
    ),
  });
}

const headRun = { bold: true, color: NAVY };

// ---------- Титульный блок ----------
const titleBlock = [
  p([run('ФинТвин', { size: 40, bold: true, color: NAVY })], { spacing: { after: 40 } }),
  p([run('План защиты сайта на зачёте', { size: 28, color: INK })], { spacing: { after: 60 } }),
  p(
    [
      run('Команда из 4 человек · 9 минут показа · 3–5 минут вопросов', { size: 20, color: MUTED }),
    ],
    { spacing: { after: 200 } },
  ),
  makeTable(
    [
      [
        cellText('Сайт', 2200, { run: headRun, shading: { type: ShadingType.CLEAR, fill: SOFT } }),
        cellText('https://finunitwini.duckdns.org', 7438),
      ],
      [
        cellText('Консоль', 2200, { run: headRun, shading: { type: ShadingType.CLEAR, fill: SOFT } }),
        cellText('https://finunitwini.duckdns.org/app/ · вход demo / fintwin2026', 7438),
      ],
      [
        cellText('Партнёр', 2200, { run: headRun, shading: { type: ShadingType.CLEAR, fill: SOFT } }),
        cellText('partner / fintwin2026 · переключатель роли в шапке консоли', 7438),
      ],
      [
        cellText('Резерв', 2200, { run: headRun, shading: { type: ShadingType.CLEAR, fill: SOFT } }),
        cellText('docs/fintwin-deck.pdf (12 слайдов) и папка docs/screens/ со скриншотами', 7438),
      ],
    ],
    [2200, 7438],
  ),
  p([run('Дата защиты: 21 декабря 2026', { size: 20, color: MUTED })], { spacing: { before: 120 } }),
];

// ---------- 1. Роли ----------
const rolesSection = [
  heading1('1. Роли'),
  makeTable(
    [
      [
        cellText('Докладчик', 2100, { run: headRun, shading: { type: ShadingType.CLEAR, fill: SOFT } }),
        cellText('Зона и время', 2600, { run: headRun, shading: { type: ShadingType.CLEAR, fill: SOFT } }),
        cellText('Что делает', 4938, { run: headRun, shading: { type: ShadingType.CLEAR, fill: SOFT } }),
      ],
      [
        cellText('1. Ведущий', 2100),
        cellText('0:00–2:00 и 7:30–9:00', 2600),
        cellText('Открытие, диагностика, траектория, итог. Держит темп, начинает и заканчивает.', 4938),
      ],
      [
        cellText('2. Студент', 2100),
        cellText('2:00–4:30, за ноутбуком', 2600),
        cellText('Матч, отклик, двойник, кошелёк. Нажимает и комментирует свои шаги.', 4938),
      ],
      [
        cellText('3. Партнёр и этика', 2100),
        cellText('4:30–7:30, за ноутбуком', 2600),
        cellText('Кабинет партнёра, декомпозиция, этика, интеграции. Отвечает на вопросы про ценности.', 4938),
      ],
      [
        cellText('4. Хронометрист', 2100),
        cellText('весь прогон', 2600),
        cellText('Карточки «2 мин», «1 мин», «стоп». Ведёт резервный PDF. Отвечает на технические вопросы вместе с ведущим.', 4938),
      ],
    ],
    [2100, 2600, 4938],
  ),
  p([run('Имена впишите в таблицу заранее. Ведущий и оба оператора репетируют вместе минимум дважды: любой шаг, который не отработан, на защите съедает минуту.', { size: 20, color: MUTED })], { spacing: { before: 120 } }),
];

// ---------- 2. Подготовка ----------
const prepSection = [
  heading1('2. За 30 минут до защиты'),
  bullet('Открыты две вкладки: главная сайта и консоль /app/ после входа демо-студентом.'),
  bullet('Нажата «Сбросить демо» в профиле: баланс 280 FC, онбординг пройден.'),
  bullet('Масштаб браузера 100%, уведомления и лишние вкладки закрыты.'),
  bullet('Телефон с Telegram подключён к сети: бот finunitwini_bot отвечает на «Старт».'),
  bullet('Открыт docs/fintwin-deck.pdf и папка docs/screens/: резерв на случай проблем с сетью.'),
  bullet('Проверен вход партнёра (partner / fintwin2026) и возврат обратно в студента.'),
];

// ---------- 3. Сценарий ----------
const scriptSection = [
  heading1('3. Сценарий по минутам'),

  heading2('0:00–0:30 · Ведущий · титул'),
  act('Открыта главная сайта, тёмная или светлая тема, какая настроена.'),
  say('Перед вами работающий продукт: публичный сайт, консоль студента, кабинет партнёра и сайт API по одному адресу. Начнём с того, ради чего продукт существует: где ломается связка вуза и индустрии.'),

  heading2('0:30–1:20 · Ведущий говорит, студент ведёт курсор · диагностика'),
  act('Консоль → «Диагностика» → вкладка «Барьеры» → ячейка «Административные × Согласование».'),
  say('34,7 процента вузов кооперируются с индустрией, 55 процентов работают с поставщиками. Цифры из условия задания. Интенсивность ячеек оценила команда, это подписано на экране. Типичный барьер перед вами: согласование занимает недели. Декомпозиция убирает его: запрос партнёра превращается в учебные кейсы сам, без методиста.'),
  note('Если спросят про источник цифр: цифры взяты из условия задания, отдельного исследования команда не проводила.'),

  heading2('1:20–2:00 · Ведущий · траектория'),
  act('«Траектория» → карточка В «Сингулярность кампуса».'),
  say('Мы выбрали траекторию В. Метрика одна: бесшовность дня. Лекция, проект и стажировка собираются в одно расписание, а индекс на главной показывает, насколько день связан задачей.'),

  heading2('2:00–3:00 · Студент · ИИ-сват'),
  act('«Матч» → карточка задачи → кнопка «Почему так?».'),
  say('Формула прозрачная: 40 процентов покрытие навыков, 30 зона роста, 20 интересы, 10 загрузка. Пол, возраст, происхождение и средний балл в расчёт не входят, это видно на экране этики. В первой тройке всегда есть задача на вырост: правило MATCH-001, его срабатывание записано в журнал.'),

  heading2('3:00–4:30 · Студент · отклик, двойник, кошелёк'),
  act('«Откликнуться» → план первого месяца → «Перейти к двойнику» → «Начать модуль» → закрыть уведомление → «Кошелёк» → «Проверить цепочку».'),
  say('За отклик система строит план на четыре недели. Прирост компетенций считается с убывающей отдачей: чем выше уровень, тем меньше прирост. За ошибки в модуле начисляется 20 FinCoin, они идут на доработку курса для следующего потока. В кошельке каждая запись хранит хэш предыдущей, SHA-256 считается на сервере. Подмена ломает цепочку, кнопка проверки это показывает. Дневные лимиты и уникальные основания закрывают накрутку.'),

  heading2('4:30–5:30 · Партнёр · кабинет и декомпозиция'),
  act('Переключатель роли в шапке → «Партнёр и кафедра» → «Декомпозиция» → ввести «Проверка доступности мобильного приложения» → «Разложить».'),
  say('Партнёр публикует задачу одним окном. Платформа раскладывает её на 4–6 кейсов по курсам, на каждом узле сумма FinCoin. Дальше видна воронка откликов и рост компетенций. Роль партнёра отделена: он не учится и монет не получает. Персональные данные клиентов в кейсы не попадают.'),

  heading2('5:30–6:30 · Партнёр · этика'),
  act('«Этика» → «Искушение» → ползунок на максимум → «Журнал решений».'),
  say('Даже при максимальном желании баллов лёгкие задачи наверх не поднимаются. Правила ценностей вшиты в алгоритм: MATCH-001, WALLET-001, LEDGER-001, EXPORT-001. Каждое решение пишется в журнал с причиной отказа, кнопка «Почему так?» открывает ту же запись. Официальные формулировки ценностей команде не передали, и там, где текста нет, интерфейс честно пишет «текст уточняется».'),

  heading2('6:30–7:30 · Партнёр · интеграции'),
  act('«Интеграции» → «Подключить Telegram» → «Отправить тестовое письмо». На телефоне: бот прислал подтверждение привязки.'),
  say('Бот привязывается к аккаунту одноразовой ссылкой, письма уходят с адреса notifications@ на домене университета. Гости оставляют отзывы без регистрации, лимит пять отзывов в сутки с адреса. У API собственный сайт со справочником и статусом: 21 эндпоинт, uptime за 30 дней. Тёмная тема включается одной кнопкой и запоминается.'),

  heading2('7:30–8:30 · Ведущий · итог'),
  act('«Главная», на десктопе открыть дашборд: индекс бесшовности, топ действий, последние начисления.'),
  say('Продукт закрывает шесть этапов задания одним интерфейсом. Правила считает сервер, поэтому демо воспроизводимо: 124 теста API, 36 фронтенда, 22 e2e, бандл 132 килобайта в gzip. Дальше официальные тексты ценностей и пилот на факультете. Спасибо, готовы к вопросам.'),
];

// ---------- 4. Вопросы ----------
function qa(question, answer) {
  return [
    p([run(question, { bold: true })], { spacing: { before: 140, after: 40 } }),
    p([run(answer)], { spacing: { after: 80 }, indent: { left: 284 } }),
  ];
}

const qaSection = [
  heading1('4. Вероятные вопросы'),
  ...qa('Откуда в реальной системе возьмутся данные?', 'Из личного кабинета, портфолио, проектов и открытых источников рынка труда. В демо данные вымышленные и помечены полем isMock.'),
  ...qa('Как защищена приватность?', 'В матчинге нет пола, возраста, происхождения и среднего балла. Данные Telegram не читаются: хранится только идентификатор чата для уведомлений. IP авторов отзывов хранится хэшем с солью.'),
  ...qa('Что мешает накрутить FinCoin?', 'Дневные лимиты по типу действия, уникальность основания, серверная проверка и цепочка хэшей. Лайки наставнику считаются только от уникальных пользователей.'),
  ...qa('Это настоящий ИИ?', 'Нет, детерминированный алгоритм с объяснимыми факторами. Комиссия видит каждый вклад в балл, результат воспроизводим.'),
  ...qa('Почему нужен сервер, не хватило бы фронтенда?', 'Правила начисления, лимиты и цепочка хэшей обязаны жить на сервере, иначе их обходят из консоли браузера. Django даёт модели, миграции, админку и 124 теста.'),
  ...qa('Чем это отличается от личного кабинета?', 'Сквозной задачей индустрии на несколько семестров, двойником компетенций вместо среднего балла и этикой внутри алгоритма.'),
  ...qa('Что если интернет пропадёт?', 'Оболочка откроется из кэша PWA, начисления и матчинг потребуют сети. Резерв: PDF презентации и скриншоты в docs/screens/.'),
  ...qa('Сколько стоит эксплуатация?', 'Демо уже работает на VPS с PostgreSQL, HTTPS и доменом. Пилот добавит резервные копии и мониторинг; точная смета зависит от числа пользователей.'),
];

// ---------- 5. План Б ----------
const planBSection = [
  heading1('5. План Б'),
  makeTable(
    [
      [
        cellText('Что случилось', 3000, { run: headRun, shading: { type: ShadingType.CLEAR, fill: SOFT } }),
        cellText('Что делаем', 6638, { run: headRun, shading: { type: ShadingType.CLEAR, fill: SOFT } }),
      ],
      [
        cellText('Сайт не открывается', 3000),
        cellText('Хронометрист открывает PDF презентации, ведущий продолжает словами. Скриншоты в docs/screens/ показываем по вопросу.', 6638),
      ],
      [
        cellText('Шаг демо сорвался', 3000),
        cellText('«Сбросить демо» в профиле и повторить шаг. Не оправдываемся, прогон продолжается.', 6638),
      ],
      [
        cellText('Не укладываемся в 9 минут', 3000),
        cellText('Вырезаем траекторию и блок интеграций, показываем матч, кошелёк и этику: ядро задания.', 6638),
      ],
      [
        cellText('Вопрос застал врасплох', 3000),
        cellText('«В демо это не реализовано, добавим в пилот». Честный ответ сильнее выдуманного.', 6638),
      ],
    ],
    [3000, 6638],
  ),
];

// ---------- 6. Файлы ----------
const filesSection = [
  heading1('6. Ссылки и файлы'),
  bullet('Сайт: https://finunitwini.duckdns.org · консоль: /app/ · API: /developers/ · отзывы: /reviews/'),
  bullet('Логины: demo / fintwin2026 (студент), partner / fintwin2026 (партнёр).'),
  bullet('Резервная презентация: docs/fintwin-deck.pdf и docs/fintwin-deck.pptx.'),
  bullet('Скриншоты всех экранов: docs/screens/.'),
  bullet('Журнал решений по продукту: docs/decisions.md.'),
];

const doc = new Document({
  creator: 'Команда ФинТвин',
  title: 'ФинТвин: план защиты сайта',
  description: 'Сценарий защиты на зачёте, 4 докладчика',
  styles: {
    default: {
      document: { run: { font: FONT, size: 22, color: INK } },
      title: { run: { font: FONT, size: 40, bold: true, color: NAVY } },
      heading1: {
        run: { font: FONT, size: 28, bold: true, color: NAVY },
        paragraph: { spacing: { before: 320, after: 140 }, keepNext: true },
      },
      heading2: {
        run: { font: FONT, size: 24, bold: true, color: INK },
        paragraph: { spacing: { before: 240, after: 100 }, keepNext: true },
      },
    },
  },
  numbering: {
    config: [
      {
        reference: 'checklist',
        levels: [
          {
            level: 0,
            format: LevelFormat.BULLET,
            text: '\u2022',
            alignment: AlignmentType.LEFT,
            style: { paragraph: { indent: { left: 340, hanging: 227 } } },
          },
        ],
      },
    ],
  },
  sections: [
    {
      properties: {
        page: { size: { width: A4.width, height: A4.height }, margin: { top: MARGIN, bottom: MARGIN, left: MARGIN, right: MARGIN } },
      },
      children: [
        ...titleBlock,
        ...rolesSection,
        ...prepSection,
        ...scriptSection,
        ...qaSection,
        ...planBSection,
        ...filesSection,
      ],
    },
  ],
});

Packer.toBuffer(doc).then((buffer) => {
  require('fs').writeFileSync(path.join(__dirname, 'fintwin-defense-plan.docx'), buffer);
  console.log('written docs/fintwin-defense-plan.docx');
});
