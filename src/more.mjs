// The other projects. Every fact comes from the README of the project, read on 28 December 2026.
const GH = 'https://github.com/faizalam70806/', LIVE = 'https://faizalam70806.github.io/';

export const studio = {
  live: `${LIVE}xforge-studio/studio/`, code: `${GH}xforge-studio`,
  alt: 'The schema explorer of XFORGE Studio. A search for PurchLine finds 15 tables and 29 fields.',
};

/** One breakdown, in the order in which it would happen. `next` says how it goes on. */
export const process = [
  { id: 'leaks', moment: 'A sensor sees it first', name: 'Predictive Maintenance Agent', repo: 'predictive-maintenance-agent', img: 'leaks', size: [1400, 676],
    text: 'Watches real data from an air compressor, raises an alarm when it looks like an air leak, and proposes what to do.',
    result: 'Caught both leaks in the test, one of them 9.5 hours early. 5 of its 7 alarms were false, and it did not clearly beat one simple rule.',
    built: 'Python, scikit-learn, SQLite', alt: 'Chart of the compressor’s daily time under load from February to August 2020, with four reported leaks and the alarms of two detectors.', next: 'Hands its result over in code' },
  { id: 'triage', moment: 'Someone reports it in a hurry', name: 'Maintenance Triage Agent', repo: 'maintenance-triage-agent', img: 'triage', size: [1400, 630],
    text: 'Reads short, messy repair requests in English and Hinglish and proposes a work order for each, or asks a question back.',
    result: 'The offline rules get all 30 development requests right, but they were tuned on those 30. There is no real score yet.',
    built: 'Python, SQLite', alt: 'Four messy requests in English and Hinglish, each beside its proposal: two new work orders, one link to an open order and one question.', next: 'Not connected in code yet' },
  { id: 'stock', moment: 'The part is about to run out', name: 'Inventory Shortage Agent', repo: 'inventory-shortage-agent', img: 'stock', size: [1400, 653],
    text: 'Projects 30 days of stock, finds the purchase order behind a shortage and drafts a message to the vendor.',
    result: 'On made-up data, 8 of 13 items run short, and the rules match all 8 answers worked out by hand.',
    built: 'Python, SQLite', alt: 'Eight items that run short between 26 December and 5 January, each with a proposal to expedite an order or to ask the planner.', next: 'Not connected in code yet' },
  { id: 'late', moment: 'And the delivery is late', name: 'Vendor Delivery Management', repo: 'D365FO-Vendor-Delivery-Management', img: 'late', size: [1400, 607],
    text: 'An X++ extension for Dynamics 365 F&O that follows each late purchase line through follow-up, escalation, receipt and review.',
    result: 'All 22 offline checks pass. The X++ has not been compiled or run in Dynamics 365 yet.',
    built: 'X++, SSRS, OData, Python for the checks', alt: 'Five late purchase lines ranked from critical to low, and one line on its way from New to Closed.' },
];

export const pair = [
  { id: 'update', name: 'X++ Update Check', img: 'update', size: [1200, 630], live: `${LIVE}xpp-update-check/`, code: `${GH}xpp-update-check`,
    text: 'Finds the X++ that breaks in the next Dynamics 365 update. Drop in a model folder, and it lists each line and what to do. Your code stays on your computer.',
    result: 'Tried on ten public X++ repositories with 20,115 files. Not compared with the real compiler.', built: 'JavaScript',
    alt: 'The page asks: Will your X++ still build on 10.0.50? Beside it, an editor marks two lines that will not build.' },
  { id: 'brain', name: 'D365 F&O Brain', img: 'brain', size: [1200, 630], code: `${GH}d365-fo-brain`,
    text: 'A linked wiki for learning Dynamics 365 F&O, X++ and SQL. Each page has a business example, a common mistake and a recall question.',
    result: '44 topics that cite Microsoft Learn. The X++ snippets have not been compiled yet.', built: 'Markdown, Python',
    alt: 'A brain-shaped map of 44 topics in coloured groups, joined by their links.' },
];

const row = (name, what, built, code, live) => ({ name, what, built, code: [code].flat().map((c) => GH + c), live: live && LIVE + live });
export const all = [
  { group: 'Dynamics 365 F&O', rows: [
    row('XFORGE++', 'A playground for X++ in the browser', 'TypeScript', 'xforge', 'xforge/'),
    row('XFORGE Studio', 'Tables, forms and queries, as in Visual Studio', 'TypeScript', 'xforge-studio', 'xforge-studio/studio/'),
    row('Vendor Delivery Management', 'Follows late purchase lines', 'X++', 'D365FO-Vendor-Delivery-Management'),
    row('X++ Update Check', 'Finds code that breaks in the next update', 'JavaScript', 'xpp-update-check', 'xpp-update-check/'),
    row('D365 F&O Brain', 'A linked wiki with 44 topics', 'Markdown, Python', 'd365-fo-brain'),
  ] },
  { group: 'Agents and data', rows: [
    row('Predictive Maintenance Agent', 'Finds air leaks in compressor data', 'Python', 'predictive-maintenance-agent'),
    row('Maintenance Triage Agent', 'Turns messy requests into work orders', 'Python', 'maintenance-triage-agent'),
    row('Inventory Shortage Agent', 'Finds items about to run out', 'Python', 'inventory-shortage-agent'),
    row('Ryvex', 'Tells you if Python packages are ready for Windows', 'Python, JavaScript', ['ryvex-watch', 'ryvex'], 'ryvex/'),
    row('Sales Performance Dashboard', '500 sales records in Excel, Power BI, Python and SQL', 'Python, SQLite', 'sales-performance-dashboard'),
  ] },
  { group: 'Games and 3D', rows: [
    row('Grand Prix', 'A racing game drawn in coloured pencil', 'WebGL', 'grand-prix-pencil-racing', 'grand-prix-pencil-racing/grand-prix.html'),
    row('Saltcliff Open', 'A whole tennis final in a small 3D world', 'Three.js', 'saltcliff-open', 'saltcliff-open/'),
    row('Harukaze Station', 'A country railway station in spring', 'Three.js', 'harukaze-station', 'harukaze-station/'),
    row('Snake 3D', 'The classic snake game in a lit arena', 'Godot', 'snake-3d', 'snake-3d/'),
  ] },
];

/** Each skill with the project that shows it. */
export const skills = [
  ['X++ and Dynamics 365 F&O', 'An extension with forms, security roles, a batch job, an SSRS report and an OData entity, and an engine that runs X++ in the browser.', [['Vendor Delivery', '#late'], ['XFORGE++', '#xforge']]],
  ['Python', 'Agents, sensor data with scikit-learn, and a web crawler with FastAPI.', [['Air leaks', '#leaks'], ['Ryvex', `${GH}ryvex-watch`]]],
  ['SQL', 'PostgreSQL and SQLite, and a T-SQL engine that runs beside X++.', [['Ryvex', `${GH}ryvex-watch`], ['XFORGE++', '#xforge']]],
  ['AI agents', 'Read-only tools, checks in code, a log of every step, and a person who approves.', [['Triage', '#triage'], ['Shortages', '#stock']]],
  ['Web and 3D', 'TypeScript, JavaScript, Web Workers and Three.js.', [['Studio', '#studio'], ['Saltcliff Open', `${LIVE}saltcliff-open/`]]],
  ['Reporting', 'Excel and Power BI, with tests for the numbers behind them.', [['Sales dashboard', `${GH}sales-performance-dashboard`]]],
];

/** Small pictures that follow the pointer over the list: img/peek-<name>.webp */
export const peek = { 'XFORGE++': 'xforge', 'XFORGE Studio': 'studio', 'Vendor Delivery Management': 'late', 'X++ Update Check': 'update', 'D365 F&O Brain': 'brain', 'Predictive Maintenance Agent': 'leaks', 'Maintenance Triage Agent': 'triage', 'Inventory Shortage Agent': 'stock', Ryvex: 'ryvex', 'Sales Performance Dashboard': 'sales', 'Grand Prix': 'racing', 'Saltcliff Open': 'tennis', 'Harukaze Station': 'station', 'Snake 3D': 'snake' };

/** Coins to throw: label, pencil, and the number of the skill they belong to. The last ones stay away from small screens. */
export const coins = [
  ['X++', 'red', 0], ['D365 F&O', 'blue', 0], ['Python', 'yellow', 1], ['SQL', 'green', 2], ['Agents', 'violet', 3], ['TypeScript', 'blue', 4], ['JavaScript', 'yellow', 4], ['Power BI', 'orange', 5], ['Excel', 'green', 5], ['Three.js', 'violet', 4],
  ['PostgreSQL', 'blue', 2], ['scikit-learn', 'orange', 1], ['FastAPI', 'green', 1], ['SSRS', 'red', 0], ['OData', 'violet', 0], ['SQLite', 'red', 2],
];
