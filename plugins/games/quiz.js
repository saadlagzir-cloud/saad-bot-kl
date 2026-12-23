import crypto from 'crypto';
import * as Elaina from '@rexxhayanasi/elaina-baileys';

const { AIRich } = Elaina;
const CATALOG = (v) => `https://meta.ai/a2ui/catalogs/meta_ai/v${v}/catalog.json`;

const QUESTIONS = [
  { question: 'ما هي عاصمة مصر؟', options: ['القاهرة', 'الإسكندرية', 'سوهاج'], correct: 0, explanation: 'القاهرة هي عاصمة مصر.' },
  { question: 'ما أقرب كوكب إلى الشمس؟', options: ['الزهرة', 'عطارد', 'المريخ'], correct: 1, explanation: 'عطارد هو الأقرب للشمس.' },
  { question: 'كم عدد أضلاع المسدس؟', options: ['5', '7', '6'], correct: 2, explanation: 'المسدس له 6 أضلاع.' }
];

let surfaceCounter = 0;
function nextSurface() { return `s${++surfaceCounter}`; }

function makeSection(name, catalog, components, model = {}, fallback = name) {
  const surfaceId = nextSurface();
  const ui = [
    { version: '1.0', createSurface: { surfaceId, catalogId: CATALOG(catalog) } }
  ];
  if (Object.keys(model).length) {
    ui.push({ version: '1.0', updateDataModel: { surfaceId, path: '/', value: model } });
  }
  ui.push({ version: '1.0', updateComponents: { surfaceId, components } });

  return AIRich.newLayout('Single', {
    __typename: 'GenAIDeclarativeUIPrimitive',
    format: 'a2ui/1.0',
    version: 2,
    uuid: crypto.randomUUID(),
    is_streaming: 0,
    fallback_text: fallback,
    ui_json: JSON.stringify(ui)
  }, { __typename: AIRich.SECTION_TYPENAME });
}

function wrap(name, items) {
  if (items[0]?.id === 'root') return items;
  return [
    { id: 'root', component: 'Column', children: ['title', ...items.map(i => i.id)] },
    { id: 'title', component: 'Text', text: name, variant: 'h3' },
    ...items
  ];
}

// --- كل الأنواع ---
function buildAllSections() {
  surfaceCounter = 0;
  const sections = [];

  // Card
  sections.push(makeSection('Card', 1, wrap('Card', [
    { id: 'root', component: 'Card', child: 'title' },
    { id: 'title', component: 'Text', text: 'Card · -=TsM=-', variant: 'h2' }
  ]), {}, 'Card · -=TsM=-'));

  // Text
  sections.push(makeSection('Text', 1, wrap('Text', [
    { id: 'bound', component: 'Text', text: { '@path': '/status' } }
  ]), { status: 'Hello' }, 'Hello'));

  // Column
  sections.push(makeSection('Column', 1, wrap('Column', [
    { id: 'first', component: 'Text', text: 'Top' },
    { id: 'last', component: 'Text', text: 'Bottom' }
  ])));

  // Row
  sections.push(makeSection('Row', 1, [
    { id: 'root', component: 'Column', children: ['title', 'line'] },
    { id: 'title', component: 'Text', text: 'Row', variant: 'h3' },
    { id: 'line', component: 'Row', children: ['a', 'b'], justify: 'spaceBetween', align: 'center' },
    { id: 'a', component: 'Text', text: 'Left' },
    { id: 'b', component: 'Text', text: 'Right' }
  ]));

  // Divider
  sections.push(makeSection('Divider', 1, wrap('Divider', [
    { id: 'demo', component: 'Divider', axis: 'horizontal' },
    { id: 'after', component: 'Text', text: 'Below the divider' }
  ])));

  // Button + ChoicePicker
  sections.push(makeSection('Button', 1, [
    { id: 'root', component: 'Card', child: 'content' },
    { id: 'content', component: 'Column', children: ['title', 'status', 'picker', 'button'] },
    { id: 'title', component: 'Text', text: '@TheSatanicMirror on telegram', variant: 'h2' },
    { id: 'status', component: 'Text', text: { '@path': '/status' } },
    { id: 'picker', component: 'ChoicePicker', value: { '@path': '/mode' }, label: 'Mode', variant: 'mutuallyExclusive', displayStyle: 'chips', options: [{ label: 'Test', value: 'test' }, { label: 'Status', value: 'status' }] },
    { id: 'button', component: 'Button', variant: 'primary', child: 'button_label', action: { event: { name: 'sendPrompt', context: { prompt: { '@call': 'formatString', args: { value: '-=TsM=- ${/mode}' } } } } } },
    { id: 'button_label', component: 'Text', text: 'Test' }
  ], { status: 'All systems online', mode: ['test'] }, 'All systems online'));

  // ChoicePicker
  sections.push(makeSection('ChoicePicker', 1, wrap('ChoicePicker', [
    { id: 'picker', component: 'ChoicePicker', value: { '@path': '/mode' }, label: 'Mode', variant: 'mutuallyExclusive', displayStyle: 'chips', options: [{ label: 'Test', value: 'test' }, { label: 'Status', value: 'status' }] }
  ]), { mode: ['test'] }));

  // CheckBox
  sections.push(makeSection('CheckBox', 1, wrap('CheckBox', [
    { id: 'box', component: 'CheckBox', value: { '@path': '/isOn' }, label: 'Show details' },
    { id: 'note', component: 'Text', text: 'Details are visible', visible: { '@path': '/isOn' } }
  ]), { isOn: true }));

  // TextField
  sections.push(makeSection('TextField', 1, wrap('TextField', [
    { id: 'amount', component: 'TextField', value: { '@path': '/quantity' }, variant: 'number', label: 'Quantity' }
  ]), { quantity: 42 }));

  // Slider
  sections.push(makeSection('Slider', 1, wrap('Slider', [
    { id: 'slider', component: 'Slider', value: { '@path': '/level' }, label: 'Level', min: 0, max: 100, steps: 10 }
  ]), { level: 60 }));

  // Icon
  sections.push(makeSection('Icon', 1, wrap('Icon', [
    { id: 'demo', component: 'Icon', name: 'star' }
  ])));

  // ProgressBar
  sections.push(makeSection('ProgressBar', 1, wrap('ProgressBar', [
    { id: 'demo', component: 'ProgressBar', label: 'Progress', value: 72, max: 100 }
  ])));

  // Stepper
  sections.push(makeSection('Stepper', 5, wrap('Stepper', [
    { id: 'count', component: 'Stepper', value: { '@path': '/pieces' }, label: 'Pieces', min: 0, max: 10, step: 1 }
  ]), { pieces: 3 }));

  // Callout
  sections.push(makeSection('Callout', 1, wrap('Callout', [
    { id: 'demo', component: 'Callout', text: 'All systems online', tone: 'positive' }
  ])));

  // Tabs
  sections.push(makeSection('Tabs', 1, [
    { id: 'root', component: 'Column', children: ['title', 'tabs'] },
    { id: 'title', component: 'Text', text: 'Tabs', variant: 'h3' },
    { id: 'tabs', component: 'Tabs', tabs: [{ title: 'One', child: 'one' }, { title: 'Two', child: 'two' }] },
    { id: 'one', component: 'Text', text: 'First panel' },
    { id: 'two', component: 'Text', text: 'Second panel' }
  ]));

  // Header
  sections.push(makeSection('Header', 5, [
    { id: 'root', component: 'Column', children: ['head', 'body'] },
    { id: 'head', component: 'Header', title: 'Header', subtitle: '-=TsM=-' },
    { id: 'body', component: 'Text', text: 'System overview' }
  ]));

  // Hero
  sections.push(makeSection('Hero', 5, wrap('Hero', [
    { id: 'demo', component: 'Hero', value: '98', unit: '%', label: 'Uptime' }
  ])));

  // Section
  sections.push(makeSection('Section', 5, [
    { id: 'root', component: 'Column', children: ['title', 'group'] },
    { id: 'title', component: 'Text', text: 'Section', variant: 'h3' },
    { id: 'group', component: 'Section', title: 'System', children: ['inside'] },
    { id: 'inside', component: 'Text', text: 'Ready' }
  ]));

  // Footer
  sections.push(makeSection('Footer', 5, wrap('Footer', [
    { id: 'foot', component: 'Footer', text: 'Local sample data' }
  ])));

  // List
  sections.push(makeSection('List', 5, wrap('List', [
    { id: 'demo', component: 'List', items: [{ title: 'Editor', caption: 'Ready' }, { title: 'Studio', caption: 'Idle' }], density: 'regular', dividers: true }
  ])));

  // Checklist
  sections.push(makeSection('Checklist', 5, wrap('Checklist', [
    { id: 'demo', component: 'Checklist', items: [{ label: 'Select color', value: { '@path': '/paint' } }, { label: 'Draw line', value: { '@path': '/line' } }], style: 'check', layout: 'stacked' }
  ]), { paint: true, line: false }));

  // Flashcard
  sections.push(makeSection('Flashcard', 4, wrap('Flashcard', [
    { id: 'demo', component: 'Flashcard', front: 'Capital of France?', back: 'Paris' }
  ])));

  // QuizQuestion - من الكود الشغال بتاعك
  QUESTIONS.forEach((q, i) => {
    sections.push(makeSection('QuizQuestion', 4, wrap(`سؤال ${i+1}`, [
      {
        id: 'question',
        component: 'QuizQuestion',
        value: { '@path': '/guess' },
        question: q.question,
        options: q.options.map((label, idx) => ({ label, value: `o${idx}` })),
        answer: `o${q.correct}`,
        explanation: q.explanation
      }
    ]), { guess: [] }, `${q.question}\n${q.options.map((o,idx)=>`${idx+1}. ${o}`).join('\n')}`));
  });

  // Drawing
  sections.push(makeSection('Drawing', 5, wrap('Drawing', [
    { id: 'demo', component: 'Drawing', width: 240, height: 120, description: 'Two shapes', shapes: [{ type: 'rect', x: 20, y: 20, w: 80, h: 80, fill: 'blue' }, { type: 'circle', cx: 170, cy: 60, r: 36, fill: 'green' }] }
  ])));

  // Diagram
  sections.push(makeSection('Diagram', 1, wrap('Diagram', [
    { id: 'demo', component: 'Diagram', source: 'pie\n"Blue" : 60\n"Green" : 40', description: 'Blue 60, green 40', svg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 120"><rect x="20" y="35" width="120" height="50" fill="#2563eb"/><rect x="140" y="35" width="80" height="50" fill="#059669"/></svg>' }
  ])));

  // Stats
  sections.push(makeSection('Stats', 5, wrap('Stats', [
    { id: 'demo', component: 'Stats', items: [{ label: 'Runs', value: '42' }, { label: 'Success', value: '98%' }], layout: 'grid' }
  ])));

  // Bars
  sections.push(makeSection('Bars', 5, wrap('Bars', [
    { id: 'demo', component: 'Bars', items: [{ label: 'Alpha', value: 8, max: 10 }, { label: 'Beta', value: 5, max: 10 }], style: 'thick' }
  ])));

  // Rings
  sections.push(makeSection('Rings', 5, wrap('Rings', [
    { id: 'demo', component: 'Rings', items: [{ label: 'Read', value: 6, max: 10 }, { label: 'Write', value: 8, max: 10 }] }
  ])));

  // Scale
  sections.push(makeSection('Scale', 5, wrap('Scale', [
    { id: 'demo', component: 'Scale', label: 'Level', value: 65, min: 0, zones: [{ label: 'Low', to: 40 }, { label: 'Mid', to: 70 }, { label: 'High', to: 100 }], style: 'mono' }
  ])));

  // Breakdown
  sections.push(makeSection('Breakdown', 5, wrap('Breakdown', [
    { id: 'demo', component: 'Breakdown', parts: [{ label: 'Work', value: 65 }, { label: 'Rest', value: 35 }], legend: true }
  ])));

  // Chart
  sections.push(makeSection('Chart', 5, wrap('Chart', [
    { id: 'demo', component: 'Chart', kind: 'line', labels: ['Mon', 'Tue', 'Wed'], series: [{ name: 'Tasks', values: [3, 8, 6] }] }
  ])));

  // Radar
  sections.push(makeSection('Radar', 5, wrap('Radar', [
    { id: 'demo', component: 'Radar', axes: ['Speed', 'Power', 'Range'], series: [{ name: 'Alpha', values: [8, 6, 9] }], max: 10 }
  ])));

  // Table
  sections.push(makeSection('Table', 5, wrap('Table', [
    { id: 'demo', component: 'Table', columns: ['Plan', 'Seats'], rows: [{ cells: ['Basic', '1'] }, { cells: ['Team', '5'] }], layout: 'even' }
  ])));

  // Ranges
  sections.push(makeSection('Ranges', 5, wrap('Ranges', [
    { id: 'demo', component: 'Ranges', items: [{ label: 'Monday', low: 8, high: 16, current: 12 }, { label: 'Tuesday', low: 10, high: 20, current: 14 }], unit: '°C', style: 'temperature' }
  ])));

  // Ranking
  sections.push(makeSection('Ranking', 5, wrap('Ranking', [
    { id: 'demo', component: 'Ranking', items: [{ label: 'Alpha', value: 95, text: '95' }, { label: 'Beta', value: 80, text: '80' }], max: 100 }
  ])));

  // Matchup
  sections.push(makeSection('Matchup', 5, wrap('Matchup', [
    { id: 'demo', component: 'Matchup', left: { name: 'Blue', value: '3' }, right: { name: 'Green', value: '2' }, status: 'Final' }
  ])));

  // Versus
  sections.push(makeSection('Versus', 5, wrap('Versus', [
    { id: 'demo', component: 'Versus', left: { name: 'Blue' }, right: { name: 'Green' }, rows: [{ label: 'Points', left: '8', right: '6', leftValue: 8, rightValue: 6, winner: 'left' }] }
  ])));

  // Timeline
  sections.push(makeSection('Timeline', 5, wrap('Timeline', [
    { id: 'demo', component: 'Timeline', items: [{ title: 'Started', time: '09:00', state: 'done' }, { title: 'Running', time: '10:00', state: 'current' }, { title: 'Finish', time: '11:00', state: 'upcoming' }], marker: 'dot' }
  ])));

  // Journey
  sections.push(makeSection('Journey', 5, wrap('Journey', [
    { id: 'demo', component: 'Journey', legs: [{ mode: 'train', from: { code: 'BER', time: '08:15' }, to: { code: 'HAM', time: '10:15' } }] }
  ])));

  // SleepStages
  sections.push(makeSection('SleepStages', 5, wrap('SleepStages', [
    { id: 'demo', component: 'SleepStages', start: '22:00', end: '23:00', stages: [{ stage: 'light', minutes: 20 }, { stage: 'deep', minutes: 30 }, { stage: 'rem', minutes: 10 }] }
  ])));

  // Calendar
  sections.push(makeSection('Calendar', 5, wrap('Calendar', [
    { id: 'demo', component: 'Calendar', year: 2026, month: 12, today: 16, firstDay: 'monday', days: [{ day: 16, dots: 1, highlighted: true }] }
  ])));

  // Map
  sections.push(makeSection('Map', 5, wrap('Map', [
    { id: 'demo', component: 'Map', places: [{ name: 'Berlin', latitude: 52.52, longitude: 13.405 }], height: 'short' }
  ])));

  // Message
  sections.push(makeSection('Message', 5, wrap('Message', [
    { id: 'demo', component: 'Message', sender: 'Studio', body: 'The new drawing is ready.', subject: 'Preview' }
  ])));

  // Receipt
  sections.push(makeSection('Receipt', 5, wrap('Receipt', [
    { id: 'demo', component: 'Receipt', lines: [{ label: 'Pen', amount: '2.00', kind: 'item' }, { label: 'Paper', amount: '3.00', kind: 'item' }, { label: 'Total', amount: '5.00', kind: 'total' }] }
  ])));

  // Pick
  sections.push(makeSection('Pick', 5, wrap('Pick', [
    { id: 'demo', component: 'Pick', title: 'Blue pen', caption: 'Fine tip', reason: 'Works well for sketching' }
  ])));

  // Image - fallback لو مفيش url
  sections.push(makeSection('Image', 1, wrap('Image', [
    { id: 'demo', component: 'Text', text: 'Image skipped · set imageUrl' }
  ])));

  return sections;
}

const handler = async (m, { conn }) => {
  try {
    const rich = new AIRich(conn);
    buildAllSections().forEach(sec => rich.addSection(sec));
    await rich.send(m.chat);
  } catch (error) {
    await m.reply(`فشل: ${error.message}`);
  }
};

handler.help = ['metaquiz'];
handler.tags = ['game'];
handler.command = /^quiz$/i;

export default handler;