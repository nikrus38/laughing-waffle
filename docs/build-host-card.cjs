/* Карточка ведущего: опорный план для импровизации + карта страниц сайта.
   Две страницы, печать и держать рядом. Запуск: node docs/build-host-card.cjs */
const path = require('path');
const fs = require('fs');
const {
  Document, Packer, Paragraph, TextRun, Table, TableRow, TableCell,
  WidthType, AlignmentType, HeadingLevel, LevelFormat, ShadingType,
} = require('docx');

const FONT = 'Open Sans';
const NAVY = '233E76';
const INK = '1E2A3A';
const MUTED = '5F6F7E';
const SOFT = 'F3F6FA';
const A4 = { width: 11906, height: 16838 };
const MARGIN = 900;
const CONTENT = A4.width - MARGIN * 2;

const run = (t, o = {}) => new TextRun({ text: t, font: FONT, size: 20, color: INK, ...o });
const p = (c, o = {}) => new Paragraph({ children: Array.isArray(c) ? c : [c], ...o });

const cell = (c, w, o = {}) =>
  new TableCell({ children: Array.isArray(c) ? c : [c], width: { size: w, type: WidthType.DXA }, margins: { top: 60, bottom: 60, left: 100, right: 100 }, ...o });
const ct = (t, w, o = {}) => cell(p([run(t, o.run || {})]), w, o);

function table(rows, widths) {
  return new Table({ columnWidths: widths, width: { size: CONTENT, type: WidthType.DXA }, rows: rows.map((cs) => new TableRow({ children: cs })) });
}
const HEAD = { bold: true, color: NAVY };
const FILL = { type: ShadingType.CLEAR, fill: SOFT };

function block(time, points, screen) {
  return [
    p([run(time, { bold: true, size: 22, color: NAVY })], { spacing: { before: 160, after: 40 }, keepNext: true }),
    screen ? p([run('экран: ', { color: MUTED }), run(screen, { italics: true })], { spacing: { after: 30 } }) : null,
    ...points.map((t) =>
      p([run('\u2022  ' + t)], { spacing: { after: 30 }, indent: { left: 227 } }),
    ),
  ].filter(Boolean);
}

const page1 = [
  p([run('Карточка ведущего', { size: 32, bold: true, color: NAVY })], { spacing: { after: 30 } }),
  p([run('Опорные точки: говорить своими словами, цифры называть точно.', { size: 18, color: MUTED })], { spacing: { after: 120 } }),

  ...block('0:00–0:30 · Открытие', [
    'кто мы, что перед вами работающий продукт',
    'один адрес: finunitwini.duckdns.org',
    'переход: «начнём с того, ради чего продукт существует»',
  ], 'главная сайта'),

  ...block('0:30–1:20 · Диагностика', [
    '34,7% вузов кооперируются с индустрией, 55% с поставщиками (из задания), разрыв почти в два раза',
    'нажать ячейку «Административные × Согласование», прочитать пояснение',
    'честность: «интенсивность ячеек оценила команда, это подписано на экране»',
    'смысл: согласование неделями снимается декомпозицией',
    'если спросили про источник: «цифры из условия задания»',
  ], 'консоль → Диагностика → Барьеры'),

  ...block('1:20–2:00 · Траектория', [
    'выбрали В «Сингулярность кампуса»',
    'метрика одна: бесшовность, лекция + проект + стажировка в одном дне',
    'если есть время: кнопка «Сравнить», радар по 5 критериям',
    'переход: «Передаю Студенту»',
  ], 'Траектория → карточка В'),

  p([run('2:00–7:30 · Вы не говорите', { bold: true, size: 22, color: NAVY })], { spacing: { before: 160, after: 40 }, keepNext: true }),
  p([run('сидите сбоку, держите темп; если оператор запнулся, спокойно: «Сбросить демо и повторяем шаг». Смысл блоков держите в голове, чтобы вставить фразу: матч = формула 40/30/20/10; двойник = компетенции вместо среднего балла; кошелёк = цепочка SHA-256; декомпозиция = запрос в 4–6 кейсов; этика = правила в коде и журнал решений.')], { spacing: { after: 120 } }),

  ...block('7:30–8:30 · Итог', [
    'шесть этапов задания в одном продукте',
    'правила считает сервер, демо воспроизводимо',
    'цифры: 124 теста API, 36 фронтенда, 22 e2e, 21 эндпоинт, 132 КБ gzip',
    'что дальше: официальные тексты ценностей, пилот на факультете',
    'финал: «Спасибо, готовы к вопросам»',
  ], 'Главная, дашборд на десктопе'),

  p([run('Вопросы: технические берёт хронометрист, продуктовые (матчинг, FinCoin) студент, ценности и этика партнёр. Вы распределяете: «на этот вопрос ответит...».', { size: 18, color: MUTED })], { spacing: { before: 100 } }),
];

const page2 = [
  p([run('Карта сайта: что где открывать', { size: 28, bold: true, color: NAVY })], { spacing: { before: 200, after: 100 }, pageBreakBefore: true }),
  table(
    [
      [ct('Страница', 4400, { run: HEAD, shading: FILL }), ct('Что показывать', 5238, { run: HEAD, shading: FILL })],
      [ct('/ (главная)', 4400), ct('публичный сайт; кнопка темы в служебной строке сверху', 5238)],
      [ct('/app/', 4400), ct('консоль после входа demo / fintwin2026', 5238)],
      [ct('Диагностика', 4400), ct('тепловая карта барьеров; ещё вкладки «Потоки» и «Прогноз»', 5238)],
      [ct('Траектория', 4400), ct('три карточки А/Б/В, В выделена; «Сравнить»', 5238)],
      [ct('Матч', 4400), ct('карточки задач, кнопка «Почему так?»', 5238)],
      [ct('Двойник', 4400), ct('радар 8 компетенций, микромодули', 5238)],
      [ct('Кошелёк', 4400), ct('лента, «Проверить цепочку», «Начислить (демо)»', 5238)],
      [ct('Этика', 4400), ct('10 ценностей, «Искушение», «Журнал решений»', 5238)],
      [ct('Декомпозиция', 4400), ct('роль партнёра: ввод задачи → «Разложить»', 5238)],
      [ct('Интеграции', 4400), ct('«Подключить Telegram», «Отправить тестовое письмо»', 5238)],
      [ct('Профиль', 4400), ct('«Сбросить демо»: возврат в исходное состояние', 5238)],
      [ct('/developers/', 4400), ct('сайт API: справочник 21 эндпоинт, статус, терминал с curl', 5238)],
      [ct('/reviews/', 4400), ct('отзывы без регистрации, звёзды, средняя оценка', 5238)],
      [ct('/install/', 4400), ct('установка PWA: рабочий стол, домашний экран, Telegram', 5238)],
    ],
    [4400, 5238],
  ),
  p([run('Если что-то пошло не так', { size: 24, bold: true, color: NAVY })], { spacing: { before: 200, after: 60 }, keepNext: true }),
  table(
    [
      [ct('Ситуация', 3600, { run: HEAD, shading: FILL }), ct('Действие', 6038, { run: HEAD, shading: FILL })],
      [ct('Сайт не открывается', 3600), ct('хронометрист открывает docs/fintwin-deck.pdf, вы продолжаете словами', 6038)],
      [ct('Шаг демо сорвался', 3600), ct('«Сбросить демо» в профиле и повтор шага, без объяснений', 6038)],
      [ct('Не хватает времени', 3600), ct('резать Траекторию и Интеграции; ядро: Матч, Кошелёк, Этика', 6038)],
      [ct('Вопрос не по плану', 3600), ct('«В демо это не реализовано, добавим в пилот»', 6038)],
    ],
    [3600, 6038],
  ),
];

const doc = new Document({
  creator: 'Команда ФинТвин',
  title: 'ФинТвин: карточка ведущего',
  styles: { default: { document: { run: { font: FONT, size: 20, color: INK } } } },
  sections: [{
    properties: { page: { size: { width: A4.width, height: A4.height }, margin: { top: MARGIN, bottom: MARGIN, left: MARGIN, right: MARGIN } } },
    children: [...page1, ...page2],
  }],
});

Packer.toBuffer(doc).then((b) => {
  fs.writeFileSync(path.join(__dirname, 'fintwin-host-card.docx'), b);
  console.log('written docs/fintwin-host-card.docx');
});
