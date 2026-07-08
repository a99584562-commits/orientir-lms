import type { Assignment, Course, Department, Employee } from './types'

// Демо-видео (прямой mp4) и inline-SVG «скриншот портала» — чтобы медиа-блоки были видны из коробки.
const WELCOME_VIDEO = 'https://www.w3schools.com/html/mov_bbb.mp4'

const PORTAL_SHOT =
  'data:image/svg+xml;charset=utf-8,' +
  encodeURIComponent(
    `<svg xmlns='http://www.w3.org/2000/svg' width='1200' height='700' viewBox='0 0 1200 700' font-family='Manrope,Segoe UI,Arial,sans-serif'>
      <defs><linearGradient id='acc' x1='0' y1='0' x2='1' y2='1'><stop offset='0' stop-color='#635BFF'/><stop offset='1' stop-color='#9B7BFF'/></linearGradient></defs>
      <rect width='1200' height='700' rx='24' fill='#ECEEF7'/>
      <rect x='48' y='40' width='1104' height='620' rx='18' fill='#FFFFFF'/>
      <rect x='48' y='40' width='1104' height='56' rx='18' fill='#F6F7FC'/>
      <circle cx='84' cy='68' r='7' fill='#FF6B6B'/><circle cx='108' cy='68' r='7' fill='#FDBA3B'/><circle cx='132' cy='68' r='7' fill='#2DD4A7'/>
      <rect x='170' y='56' width='460' height='26' rx='13' fill='#FFFFFF' stroke='#E6E8F3'/>
      <text x='190' y='74' font-size='15' fill='#9AA0BD'>portal.company.ru</text>
      <rect x='48' y='96' width='250' height='564' fill='#FBFBFE'/>
      <rect x='78' y='128' width='42' height='42' rx='12' fill='url(#acc)'/>
      <rect x='132' y='140' width='96' height='14' rx='7' fill='#C7CADB'/>
      <rect x='78' y='206' width='190' height='40' rx='11' fill='#EEECFF'/><rect x='98' y='220' width='120' height='12' rx='6' fill='#7C74F2'/>
      <rect x='98' y='276' width='150' height='12' rx='6' fill='#C7CADB'/><rect x='98' y='320' width='130' height='12' rx='6' fill='#C7CADB'/><rect x='98' y='364' width='140' height='12' rx='6' fill='#C7CADB'/>
      <rect x='330' y='128' width='280' height='22' rx='11' fill='#2A2C42'/><rect x='330' y='162' width='180' height='12' rx='6' fill='#B9BDD1'/>
      <rect x='1000' y='126' width='120' height='34' rx='17' fill='url(#acc)'/>
      <rect x='330' y='214' width='250' height='120' rx='16' fill='#F6F7FC'/><rect x='356' y='240' width='40' height='40' rx='11' fill='#EEECFF'/><rect x='356' y='294' width='150' height='20' rx='8' fill='#2A2C42'/>
      <rect x='602' y='214' width='250' height='120' rx='16' fill='#F6F7FC'/><rect x='628' y='240' width='40' height='40' rx='11' fill='#E3F5EE'/><rect x='628' y='294' width='150' height='20' rx='8' fill='#2A2C42'/>
      <rect x='874' y='214' width='246' height='120' rx='16' fill='#F6F7FC'/><rect x='900' y='240' width='40' height='40' rx='11' fill='#FBE9EC'/><rect x='900' y='294' width='150' height='20' rx='8' fill='#2A2C42'/>
      <rect x='330' y='364' width='790' height='266' rx='16' fill='#F6F7FC'/>
      <g fill='#FFFFFF'><rect x='354' y='392' width='742' height='48' rx='10'/><rect x='354' y='452' width='742' height='48' rx='10'/><rect x='354' y='512' width='742' height='48' rx='10'/><rect x='354' y='572' width='742' height='48' rx='10'/></g>
      <g fill='#C7CADB'><rect x='378' y='410' width='150' height='12' rx='6'/><rect x='378' y='470' width='190' height='12' rx='6'/><rect x='378' y='530' width='160' height='12' rx='6'/><rect x='378' y='590' width='180' height='12' rx='6'/></g>
      <g fill='url(#acc)'><rect x='980' y='406' width='92' height='20' rx='10' opacity='0.85'/><rect x='980' y='466' width='92' height='20' rx='10' opacity='0.5'/><rect x='980' y='526' width='92' height='20' rx='10' opacity='0.85'/><rect x='980' y='586' width='92' height='20' rx='10' opacity='0.5'/></g>
    </svg>`,
  )

export const departments: Department[] = [
  { id: 'd-hr', name: 'Онбординг и HR' },
  { id: 'd-sales', name: 'Продажи' },
  { id: 'd-support', name: 'Поддержка' },
  { id: 'd-prod', name: 'Производство' },
  { id: 'd-mkt', name: 'Маркетинг' },
]

export const courses: Course[] = [
  {
    id: 'c-onb',
    title: 'Добро пожаловать: онбординг новичка',
    description:
      'Всё, что нужно знать в первую неделю: о компании, ценностях, структуре и инструментах.',
    departmentId: 'd-hr',
    emoji: '🚀',
    gradient: ['#635BFF', '#9B7BFF'],
    mandatory: true,
    durationDays: 14,
    updatedAt: '2026-06-30T10:00:00.000Z',
    blocks: [
      {
        id: 'c-onb-b1',
        kind: 'lesson',
        title: 'О компании и наших ценностях',
        minutes: 6,
        sections: [
          {
            id: 's1',
            kind: 'text',
            title: 'Кто мы',
            body: 'Мы помогаем бизнесу расти через понятные процессы и заботу о клиенте. За последние 3 года команда выросла втрое, а клиентов стало более 400. Ты — часть этого роста.',
          },
          {
            id: 's-video',
            kind: 'video',
            title: 'Приветствие от руководителя',
            body: '',
            url: WELCOME_VIDEO,
            caption: 'Короткое видео-приветствие (демо-ролик)',
          },
          {
            id: 's2',
            kind: 'callout',
            title: 'Наш принцип',
            body: 'Сначала польза для клиента — потом всё остальное. Если решение полезно клиенту и честно для компании, у тебя есть право его принять.',
          },
          {
            id: 's3',
            kind: 'list',
            title: 'Три ценности, на которых всё держится',
            body: '',
            items: [
              'Прозрачность — говорим как есть, без «замыливания» проблем.',
              'Скорость с качеством — быстро, но не в ущерб результату.',
              'Взаимовыручка — сильная команда важнее сильного одиночки.',
            ],
          },
        ],
      },
      {
        id: 'c-onb-b2',
        kind: 'lesson',
        title: 'Оргструктура: кто есть кто',
        minutes: 5,
        sections: [
          {
            id: 's1',
            kind: 'text',
            title: 'Как устроена команда',
            body: 'Компания состоит из пяти направлений. Каждое отвечает за свой участок пути клиента — от первого касания до сопровождения.',
          },
          {
            id: 's2',
            kind: 'list',
            title: 'Направления',
            body: '',
            items: [
              'Продажи — приводят и закрывают клиентов.',
              'Поддержка — сопровождают и удерживают.',
              'Производство — делают продукт и услуги.',
              'Маркетинг — создают поток заявок.',
              'HR — растят и берегут команду.',
            ],
          },
          {
            id: 's3',
            kind: 'quote',
            body: 'Не знаешь, к кому идти с вопросом? Иди к своему наставнику — он подскажет верный контакт за минуту.',
          },
        ],
      },
      {
        id: 'c-onb-b3',
        kind: 'test',
        title: 'Проверка: знакомство с компанией',
        settings: { passScore: 80, attempts: 3, shuffle: true, showAnswers: true, timeLimitMin: null },
        questions: [
          {
            id: 'c-onb-b3-q1',
            type: 'single',
            text: 'Какой принцип у нас стоит на первом месте?',
            options: [
              { id: 'a', text: 'Максимальная прибыль в моменте' },
              { id: 'b', text: 'Сначала польза для клиента' },
              { id: 'c', text: 'Строгое соблюдение регламента любой ценой' },
              { id: 'd', text: 'Скорость важнее качества' },
            ],
            correct: ['b'],
            explanation: 'Ключевой принцип: сначала польза для клиента — потом всё остальное.',
          },
          {
            id: 'c-onb-b3-q2',
            type: 'multiple',
            text: 'Выбери три наши ценности:',
            options: [
              { id: 'a', text: 'Прозрачность' },
              { id: 'b', text: 'Скорость с качеством' },
              { id: 'c', text: 'Взаимовыручка' },
              { id: 'd', text: 'Конкуренция между коллегами' },
            ],
            correct: ['a', 'b', 'c'],
            explanation: 'Прозрачность, скорость с качеством и взаимовыручка. Конкуренция внутри команды — не про нас.',
          },
          {
            id: 'c-onb-b3-q3',
            type: 'single',
            text: 'Сколько направлений в компании?',
            options: [
              { id: 'a', text: 'Три' },
              { id: 'b', text: 'Четыре' },
              { id: 'c', text: 'Пять' },
              { id: 'd', text: 'Семь' },
            ],
            correct: ['c'],
          },
          {
            id: 'c-onb-b3-q4',
            type: 'boolean',
            text: 'Если решение полезно клиенту и честно для компании — сотрудник вправе его принять.',
            options: [
              { id: 'yes', text: 'Верно' },
              { id: 'no', text: 'Неверно' },
            ],
            correct: ['yes'],
          },
          {
            id: 'c-onb-b3-q5',
            type: 'single',
            text: 'К кому идти новичку с непонятным вопросом?',
            options: [
              { id: 'a', text: 'К генеральному директору напрямую' },
              { id: 'b', text: 'К своему наставнику' },
              { id: 'c', text: 'Разбираться самому, никого не отвлекая' },
              { id: 'd', text: 'Написать в общий чат и ждать' },
            ],
            correct: ['b'],
          },
        ],
      },
      {
        id: 'c-onb-b4',
        kind: 'lesson',
        title: 'Инструменты и доступы',
        minutes: 4,
        sections: [
          {
            id: 's1',
            kind: 'text',
            title: 'Где мы работаем',
            body: 'Основная рабочая среда — корпоративный портал. В нём задачи, база знаний, чаты и CRM. Доступы выдаёт руководитель в первый день.',
          },
          {
            id: 's-shot',
            kind: 'image',
            title: 'Так выглядит рабочий стол портала',
            body: '',
            url: PORTAL_SHOT,
            caption: 'Главный экран корпоративного портала',
          },
          {
            id: 's2',
            kind: 'callout',
            title: 'Важно про безопасность',
            body: 'Никогда не передавай свой логин и пароль коллегам. Для совместной работы есть роли и права доступа.',
          },
        ],
      },
      {
        id: 'c-onb-b5',
        kind: 'test',
        title: 'Итоговая аттестация онбординга',
        settings: { passScore: 80, attempts: 2, shuffle: false, showAnswers: false, timeLimitMin: 10 },
        questions: [
          {
            id: 'c-onb-b5-q1',
            type: 'single',
            text: 'Кто выдаёт доступы в первый рабочий день?',
            options: [
              { id: 'a', text: 'Системный администратор по заявке' },
              { id: 'b', text: 'Руководитель' },
              { id: 'c', text: 'Коллега за соседним столом' },
            ],
            correct: ['b'],
          },
          {
            id: 'c-onb-b5-q2',
            type: 'boolean',
            text: 'Можно передать свой пароль коллеге, если он просит помочь с задачей.',
            options: [
              { id: 'yes', text: 'Да' },
              { id: 'no', text: 'Нет' },
            ],
            correct: ['no'],
          },
          {
            id: 'c-onb-b5-q3',
            type: 'multiple',
            text: 'Что находится на корпоративном портале?',
            options: [
              { id: 'a', text: 'Задачи' },
              { id: 'b', text: 'База знаний' },
              { id: 'c', text: 'CRM' },
              { id: 'd', text: 'Личный банковский кабинет' },
            ],
            correct: ['a', 'b', 'c'],
          },
        ],
      },
    ],
  },
  {
    id: 'c-sales',
    title: 'Стандарты работы с клиентом',
    description: 'Скрипт первого контакта, работа с возражениями и гигиена CRM для менеджеров.',
    departmentId: 'd-sales',
    emoji: '🎯',
    gradient: ['#0EA5E9', '#6366F1'],
    mandatory: true,
    durationDays: 21,
    updatedAt: '2026-07-01T12:00:00.000Z',
    blocks: [
      {
        id: 'c-sales-b1',
        kind: 'lesson',
        title: 'Первый контакт: структура разговора',
        minutes: 7,
        sections: [
          {
            id: 's1',
            kind: 'text',
            title: 'Цель первого звонка',
            body: 'Задача первого контакта — не продать, а понять задачу клиента и договориться о следующем шаге. Продажа — результат правильно заданных вопросов.',
          },
          {
            id: 's2',
            kind: 'list',
            title: 'Каркас разговора',
            body: '',
            items: [
              'Приветствие и представление — коротко и по делу.',
              'Вопросы о ситуации и задаче клиента.',
              'Резюме услышанного своими словами.',
              'Договорённость о конкретном следующем шаге.',
            ],
          },
        ],
      },
      {
        id: 'c-sales-b2',
        kind: 'lesson',
        title: 'Работа с возражениями',
        minutes: 8,
        sections: [
          {
            id: 's1',
            kind: 'text',
            title: 'Возражение — это интерес',
            body: 'Если клиент возражает, значит он всё ещё в диалоге. Не спорь — сначала присоединись, потом уточни, потом ответь по сути.',
          },
          {
            id: 's2',
            kind: 'callout',
            title: 'Формула «дорого»',
            body: 'На «дорого» не оправдываемся ценой. Возвращаемся к ценности: что клиент получает и какую задачу это закрывает.',
          },
        ],
      },
      {
        id: 'c-sales-b3',
        kind: 'test',
        title: 'Возражения на практике',
        settings: { passScore: 75, attempts: 3, shuffle: true, showAnswers: true, timeLimitMin: null },
        questions: [
          {
            id: 'c-sales-b3-q1',
            type: 'single',
            text: 'Какова главная цель первого контакта?',
            options: [
              { id: 'a', text: 'Продать здесь и сейчас' },
              { id: 'b', text: 'Понять задачу и договориться о следующем шаге' },
              { id: 'c', text: 'Рассказать всё о продукте' },
            ],
            correct: ['b'],
          },
          {
            id: 'c-sales-b3-q2',
            type: 'single',
            text: 'Клиент говорит «дорого». Лучшая реакция?',
            options: [
              { id: 'a', text: 'Сразу дать скидку' },
              { id: 'b', text: 'Вернуться к ценности и задаче клиента' },
              { id: 'c', text: 'Согласиться, что продукт дорогой' },
            ],
            correct: ['b'],
            explanation: 'На «дорого» мы возвращаемся к ценности, а не оправдываемся ценой.',
          },
          {
            id: 'c-sales-b3-q3',
            type: 'multiple',
            text: 'Что входит в каркас первого разговора?',
            options: [
              { id: 'a', text: 'Вопросы о задаче клиента' },
              { id: 'b', text: 'Резюме услышанного' },
              { id: 'c', text: 'Договорённость о следующем шаге' },
              { id: 'd', text: 'Длинный монолог о компании' },
            ],
            correct: ['a', 'b', 'c'],
          },
        ],
      },
      {
        id: 'c-sales-b4',
        kind: 'lesson',
        title: 'CRM-гигиена',
        minutes: 5,
        sections: [
          {
            id: 's1',
            kind: 'text',
            title: 'Почему это важно',
            body: 'Чистая CRM — это деньги. Просроченная задача или потерянный контакт = потерянная сделка. Каждое касание фиксируем сразу.',
          },
          {
            id: 's2',
            kind: 'list',
            title: 'Минимальные правила',
            body: '',
            items: [
              'У каждой сделки есть задача с датой.',
              'После разговора — комментарий и следующий шаг.',
              'Нет «висящих» сделок без действия дольше 3 дней.',
            ],
          },
        ],
      },
      {
        id: 'c-sales-b5',
        kind: 'test',
        title: 'Аттестация менеджера',
        settings: { passScore: 80, attempts: 2, shuffle: false, showAnswers: false, timeLimitMin: 12 },
        questions: [
          {
            id: 'c-sales-b5-q1',
            type: 'boolean',
            text: 'Сделка может «висеть» без действий сколько угодно, если клиент думает.',
            options: [
              { id: 'yes', text: 'Да' },
              { id: 'no', text: 'Нет' },
            ],
            correct: ['no'],
          },
          {
            id: 'c-sales-b5-q2',
            type: 'single',
            text: 'Что делаем сразу после разговора с клиентом?',
            options: [
              { id: 'a', text: 'Фиксируем комментарий и следующий шаг' },
              { id: 'b', text: 'Ничего, вспомним позже' },
              { id: 'c', text: 'Закрываем сделку' },
            ],
            correct: ['a'],
          },
        ],
      },
    ],
  },
  {
    id: 'c-support',
    title: 'Техподдержка: регламенты',
    description: 'SLA, приоритеты обращений и правильная тональность общения с клиентом.',
    departmentId: 'd-support',
    emoji: '🛟',
    gradient: ['#10B981', '#0EA5E9'],
    mandatory: false,
    durationDays: 14,
    updatedAt: '2026-06-28T09:00:00.000Z',
    blocks: [
      {
        id: 'c-support-b1',
        kind: 'lesson',
        title: 'SLA и приоритеты',
        minutes: 6,
        sections: [
          {
            id: 's1',
            kind: 'text',
            title: 'Что такое SLA',
            body: 'SLA — обещание по времени реакции и решения. Нарушенный SLA бьёт по доверию сильнее, чем сама проблема.',
          },
          {
            id: 's2',
            kind: 'list',
            title: 'Приоритеты',
            body: '',
            items: [
              'Критичный — всё встало, реагируем в течение 15 минут.',
              'Высокий — важная функция недоступна, до 1 часа.',
              'Обычный — вопрос или мелкая ошибка, до 8 часов.',
            ],
          },
        ],
      },
      {
        id: 'c-support-b2',
        kind: 'test',
        title: 'Проверка по SLA',
        settings: { passScore: 80, attempts: 0, shuffle: true, showAnswers: true, timeLimitMin: null },
        questions: [
          {
            id: 'c-support-b2-q1',
            type: 'single',
            text: 'Время реакции на критичный инцидент?',
            options: [
              { id: 'a', text: 'До 15 минут' },
              { id: 'b', text: 'До 1 часа' },
              { id: 'c', text: 'До 8 часов' },
            ],
            correct: ['a'],
          },
          {
            id: 'c-support-b2-q2',
            type: 'boolean',
            text: 'Нарушенный SLA бьёт по доверию клиента.',
            options: [
              { id: 'yes', text: 'Верно' },
              { id: 'no', text: 'Неверно' },
            ],
            correct: ['yes'],
          },
        ],
      },
      {
        id: 'c-support-b3',
        kind: 'lesson',
        title: 'Тональность общения',
        minutes: 4,
        sections: [
          {
            id: 's1',
            kind: 'callout',
            title: 'Главное правило',
            body: 'Клиент раздражён не на тебя, а на проблему. Держим спокойный, уважительный тон и ведём к решению.',
          },
        ],
      },
      {
        id: 'c-support-b4',
        kind: 'test',
        title: 'Разбор кейсов',
        settings: { passScore: 70, attempts: 3, shuffle: false, showAnswers: true, timeLimitMin: null },
        questions: [
          {
            id: 'c-support-b4-q1',
            type: 'single',
            text: 'Клиент пишет капслоком и злится. Как реагируем?',
            options: [
              { id: 'a', text: 'Отвечаем так же резко' },
              { id: 'b', text: 'Спокойно, по сути, ведём к решению' },
              { id: 'c', text: 'Игнорируем до тех пор, пока не успокоится' },
            ],
            correct: ['b'],
          },
        ],
      },
    ],
  },
  {
    id: 'c-safety',
    title: 'Охрана труда и техника безопасности',
    description: 'Обязательный вводный курс для производственного персонала.',
    departmentId: 'd-prod',
    emoji: '🦺',
    gradient: ['#F59E0B', '#F43F5E'],
    mandatory: true,
    durationDays: 7,
    updatedAt: '2026-06-20T08:00:00.000Z',
    blocks: [
      {
        id: 'c-safety-b1',
        kind: 'lesson',
        title: 'Базовые правила безопасности',
        minutes: 8,
        sections: [
          {
            id: 's1',
            kind: 'list',
            title: 'Всегда',
            body: '',
            items: [
              'Работаем в средствах индивидуальной защиты.',
              'Не запускаем оборудование без инструктажа.',
              'О любой неисправности сообщаем немедленно.',
            ],
          },
          {
            id: 's2',
            kind: 'callout',
            title: 'При ЧП',
            body: 'Сначала безопасность людей, потом оборудование. Знать, где ближайший огнетушитель и аптечка.',
          },
        ],
      },
      {
        id: 'c-safety-b2',
        kind: 'test',
        title: 'Проверка знаний по ТБ',
        settings: { passScore: 90, attempts: 0, shuffle: true, showAnswers: true, timeLimitMin: null },
        questions: [
          {
            id: 'c-safety-b2-q1',
            type: 'boolean',
            text: 'Можно запускать оборудование до прохождения инструктажа.',
            options: [
              { id: 'yes', text: 'Да' },
              { id: 'no', text: 'Нет' },
            ],
            correct: ['no'],
          },
          {
            id: 'c-safety-b2-q2',
            type: 'single',
            text: 'Что в приоритете при ЧП?',
            options: [
              { id: 'a', text: 'Сохранность оборудования' },
              { id: 'b', text: 'Безопасность людей' },
              { id: 'c', text: 'Продолжение работы' },
            ],
            correct: ['b'],
          },
        ],
      },
    ],
  },
]

export const employees: Employee[] = [
  { id: 'e-anna', name: 'Анна Ковалёва', position: 'Менеджер по продажам', departmentId: 'd-sales', email: 'a.kovaleva@company.ru', hiredAt: '2026-07-01', isNew: true },
  { id: 'e-pavel', name: 'Павел Новиков', position: 'Менеджер по продажам', departmentId: 'd-sales', email: 'p.novikov@company.ru', hiredAt: '2026-03-11', isNew: false },
  { id: 'e-igor', name: 'Игорь Волков', position: 'Руководитель отдела продаж', departmentId: 'd-sales', email: 'i.volkov@company.ru', hiredAt: '2025-09-02', isNew: false },
  { id: 'e-dmitry', name: 'Дмитрий Соколов', position: 'Специалист поддержки', departmentId: 'd-support', email: 'd.sokolov@company.ru', hiredAt: '2026-06-16', isNew: true },
  { id: 'e-sergey', name: 'Сергей Лебедев', position: 'Специалист поддержки', departmentId: 'd-support', email: 's.lebedev@company.ru', hiredAt: '2026-06-02', isNew: false },
  { id: 'e-elena', name: 'Елена Морозова', position: 'Оператор производства', departmentId: 'd-prod', email: 'e.morozova@company.ru', hiredAt: '2026-05-19', isNew: false },
  { id: 'e-maria', name: 'Мария Зайцева', position: 'HR-менеджер', departmentId: 'd-hr', email: 'm.zaytseva@company.ru', hiredAt: '2025-11-10', isNew: false },
  { id: 'e-olga', name: 'Ольга Смирнова', position: 'Маркетолог', departmentId: 'd-mkt', email: 'o.smirnova@company.ru', hiredAt: '2026-06-25', isNew: true },
]

function pass(blockId: string, at: string, answers: Record<string, string[]>, score = 100): {
  blockId: string
  completed: boolean
  attempts: { at: string; score: number; passed: boolean; answers: Record<string, string[]> }[]
} {
  return { blockId, completed: true, attempts: [{ at, score, passed: true, answers }] }
}

export const assignments: Assignment[] = [
  // Анна — новичок, онбординг в процессе (прошла первые уроки и первый тест), стандарты только начаты
  {
    id: 'as-anna-onb',
    employeeId: 'e-anna',
    courseId: 'c-onb',
    assignedAt: '2026-07-01T09:00:00.000Z',
    dueAt: '2026-07-15T09:00:00.000Z',
    startedAt: '2026-07-02T10:00:00.000Z',
    completedAt: null,
    blocks: [
      { blockId: 'c-onb-b1', completed: true, attempts: [] },
      { blockId: 'c-onb-b2', completed: true, attempts: [] },
      {
        blockId: 'c-onb-b3',
        completed: true,
        attempts: [
          // первая попытка провалена — ошибка в q2
          { at: '2026-07-03T11:00:00.000Z', score: 60, passed: false, answers: { 'c-onb-b3-q1': ['b'], 'c-onb-b3-q2': ['a', 'b'], 'c-onb-b3-q3': ['c'], 'c-onb-b3-q4': ['yes'], 'c-onb-b3-q5': ['d'] } },
          { at: '2026-07-03T11:20:00.000Z', score: 100, passed: true, answers: { 'c-onb-b3-q1': ['b'], 'c-onb-b3-q2': ['a', 'b', 'c'], 'c-onb-b3-q3': ['c'], 'c-onb-b3-q4': ['yes'], 'c-onb-b3-q5': ['b'] } },
        ],
      },
      { blockId: 'c-onb-b4', completed: false, attempts: [] },
      { blockId: 'c-onb-b5', completed: false, attempts: [] },
    ],
  },
  {
    id: 'as-anna-sales',
    employeeId: 'e-anna',
    courseId: 'c-sales',
    assignedAt: '2026-07-02T09:00:00.000Z',
    dueAt: '2026-07-23T09:00:00.000Z',
    startedAt: null,
    completedAt: null,
    blocks: [
      { blockId: 'c-sales-b1', completed: false, attempts: [] },
      { blockId: 'c-sales-b2', completed: false, attempts: [] },
      { blockId: 'c-sales-b3', completed: false, attempts: [] },
      { blockId: 'c-sales-b4', completed: false, attempts: [] },
      { blockId: 'c-sales-b5', completed: false, attempts: [] },
    ],
  },
  // Павел — всё пройдено
  {
    id: 'as-pavel-onb',
    employeeId: 'e-pavel',
    courseId: 'c-onb',
    assignedAt: '2026-06-10T09:00:00.000Z',
    dueAt: '2026-06-24T09:00:00.000Z',
    startedAt: '2026-06-10T12:00:00.000Z',
    completedAt: '2026-06-13T15:00:00.000Z',
    blocks: [
      { blockId: 'c-onb-b1', completed: true, attempts: [] },
      { blockId: 'c-onb-b2', completed: true, attempts: [] },
      pass('c-onb-b3', '2026-06-12T10:00:00.000Z', { 'c-onb-b3-q1': ['b'], 'c-onb-b3-q2': ['a', 'b', 'c'], 'c-onb-b3-q3': ['c'], 'c-onb-b3-q4': ['yes'], 'c-onb-b3-q5': ['b'] }),
      { blockId: 'c-onb-b4', completed: true, attempts: [] },
      pass('c-onb-b5', '2026-06-13T15:00:00.000Z', { 'c-onb-b5-q1': ['b'], 'c-onb-b5-q2': ['no'], 'c-onb-b5-q3': ['a', 'b', 'c'] }),
    ],
  },
  {
    id: 'as-pavel-sales',
    employeeId: 'e-pavel',
    courseId: 'c-sales',
    assignedAt: '2026-06-14T09:00:00.000Z',
    dueAt: '2026-07-05T09:00:00.000Z',
    startedAt: '2026-06-15T09:00:00.000Z',
    completedAt: '2026-06-20T14:00:00.000Z',
    blocks: [
      { blockId: 'c-sales-b1', completed: true, attempts: [] },
      { blockId: 'c-sales-b2', completed: true, attempts: [] },
      pass('c-sales-b3', '2026-06-17T10:00:00.000Z', { 'c-sales-b3-q1': ['b'], 'c-sales-b3-q2': ['b'], 'c-sales-b3-q3': ['a', 'b', 'c'] }),
      { blockId: 'c-sales-b4', completed: true, attempts: [] },
      pass('c-sales-b5', '2026-06-20T14:00:00.000Z', { 'c-sales-b5-q1': ['no'], 'c-sales-b5-q2': ['a'] }),
    ],
  },
  // Игорь — стандарты пройдены
  {
    id: 'as-igor-sales',
    employeeId: 'e-igor',
    courseId: 'c-sales',
    assignedAt: '2026-06-14T09:00:00.000Z',
    dueAt: '2026-07-05T09:00:00.000Z',
    startedAt: '2026-06-16T09:00:00.000Z',
    completedAt: '2026-06-22T14:00:00.000Z',
    blocks: [
      { blockId: 'c-sales-b1', completed: true, attempts: [] },
      { blockId: 'c-sales-b2', completed: true, attempts: [] },
      pass('c-sales-b3', '2026-06-18T10:00:00.000Z', { 'c-sales-b3-q1': ['b'], 'c-sales-b3-q2': ['b'], 'c-sales-b3-q3': ['a', 'b', 'c'] }),
      { blockId: 'c-sales-b4', completed: true, attempts: [] },
      pass('c-sales-b5', '2026-06-22T14:00:00.000Z', { 'c-sales-b5-q1': ['no'], 'c-sales-b5-q2': ['a'] }),
    ],
  },
  // Дмитрий — поддержка в процессе
  {
    id: 'as-dmitry-support',
    employeeId: 'e-dmitry',
    courseId: 'c-support',
    assignedAt: '2026-06-20T09:00:00.000Z',
    dueAt: '2026-07-04T09:00:00.000Z',
    startedAt: '2026-06-21T09:00:00.000Z',
    completedAt: null,
    blocks: [
      { blockId: 'c-support-b1', completed: true, attempts: [] },
      pass('c-support-b2', '2026-06-23T10:00:00.000Z', { 'c-support-b2-q1': ['a'], 'c-support-b2-q2': ['yes'] }),
      { blockId: 'c-support-b3', completed: false, attempts: [] },
      { blockId: 'c-support-b4', completed: false, attempts: [] },
    ],
  },
  // Сергей — просрочка, не начинал (в зоне риска)
  {
    id: 'as-sergey-support',
    employeeId: 'e-sergey',
    courseId: 'c-support',
    assignedAt: '2026-06-05T09:00:00.000Z',
    dueAt: '2026-06-19T09:00:00.000Z',
    startedAt: null,
    completedAt: null,
    blocks: [
      { blockId: 'c-support-b1', completed: false, attempts: [] },
      { blockId: 'c-support-b2', completed: false, attempts: [] },
      { blockId: 'c-support-b3', completed: false, attempts: [] },
      { blockId: 'c-support-b4', completed: false, attempts: [] },
    ],
  },
  // Елена — ТБ пройдено
  {
    id: 'as-elena-safety',
    employeeId: 'e-elena',
    courseId: 'c-safety',
    assignedAt: '2026-05-20T09:00:00.000Z',
    dueAt: '2026-05-27T09:00:00.000Z',
    startedAt: '2026-05-20T10:00:00.000Z',
    completedAt: '2026-05-21T11:00:00.000Z',
    blocks: [
      { blockId: 'c-safety-b1', completed: true, attempts: [] },
      pass('c-safety-b2', '2026-05-21T11:00:00.000Z', { 'c-safety-b2-q1': ['no'], 'c-safety-b2-q2': ['b'] }),
    ],
  },
  // Мария — онбординг пройден
  {
    id: 'as-maria-onb',
    employeeId: 'e-maria',
    courseId: 'c-onb',
    assignedAt: '2025-11-10T09:00:00.000Z',
    dueAt: '2025-11-24T09:00:00.000Z',
    startedAt: '2025-11-10T12:00:00.000Z',
    completedAt: '2025-11-12T16:00:00.000Z',
    blocks: [
      { blockId: 'c-onb-b1', completed: true, attempts: [] },
      { blockId: 'c-onb-b2', completed: true, attempts: [] },
      pass('c-onb-b3', '2025-11-11T10:00:00.000Z', { 'c-onb-b3-q1': ['b'], 'c-onb-b3-q2': ['a', 'b', 'c'], 'c-onb-b3-q3': ['c'], 'c-onb-b3-q4': ['yes'], 'c-onb-b3-q5': ['b'] }),
      { blockId: 'c-onb-b4', completed: true, attempts: [] },
      pass('c-onb-b5', '2025-11-12T16:00:00.000Z', { 'c-onb-b5-q1': ['b'], 'c-onb-b5-q2': ['no'], 'c-onb-b5-q3': ['a', 'b', 'c'] }),
    ],
  },
  // Ольга — онбординг начат, застряла перед тестом
  {
    id: 'as-olga-onb',
    employeeId: 'e-olga',
    courseId: 'c-onb',
    assignedAt: '2026-06-26T09:00:00.000Z',
    dueAt: '2026-07-10T09:00:00.000Z',
    startedAt: '2026-06-27T09:00:00.000Z',
    completedAt: null,
    blocks: [
      { blockId: 'c-onb-b1', completed: true, attempts: [] },
      {
        blockId: 'c-onb-b2',
        completed: false,
        attempts: [],
      },
      { blockId: 'c-onb-b3', completed: false, attempts: [] },
      { blockId: 'c-onb-b4', completed: false, attempts: [] },
      { blockId: 'c-onb-b5', completed: false, attempts: [] },
    ],
  },
]
