// Things to click, one for each project they come from. The drawings are in art/drawings.mjs.
export const toys = [
  { id: 'anvil', name: 'Anvil', say: 'XFORGE++ is where I hammer on X++.' },
  { id: 'gauge', name: 'Pressure gauge', say: 'Under load for hours? That is how my agent spots an air leak.' },
  { id: 'boat', name: 'Paper boat', say: 'A late delivery. The X++ extension follows it until it lands.' },
  { id: 'train', name: 'Local train', say: 'Harukaze Station: two cars, one track, and cherry trees made of code.' },
  { id: 'car', name: 'Racing car', say: 'My racing game is drawn with coloured pencils too.' },
  { id: 'ball', name: 'Tennis ball', say: 'Out of a tennis final that plays itself, in one HTML file.' },
];

/** Ready answers. `words` are looked for in what a visitor types. */
export const answers = [
  { ask: 'Who are you?', words: 'who name faiz alam ryvex about yourself', say: 'I’m Faiz Alam, online I go by Ryvex. I’m a final-year B.Tech student in Computer Science (Data Science) and I graduate in July 2027.', go: '#about' },
  { ask: 'Can I hire you?', words: 'hire job role internship intern work available open junior graduate when', say: 'Yes, I’m open to ERP and Dynamics 365 F&O internships and junior roles. LinkedIn is the best place to write to me.', go: '#contact' },
  { ask: 'What is XFORGE++?', words: 'xforge playground compiler x++ xpp browser learn', say: 'A playground for X++, the language of Dynamics 365 F&O. You write it in the browser and press Run. It is a learning tool, not Microsoft’s compiler.', go: '#xforge' },
  { ask: 'Do you have real F&O experience?', words: 'experience environment d365 dynamics f&o fno compiled real tested sandbox', say: 'I have no F&O environment of my own. My X++ extension passes 22 offline checks, but it has not been compiled in Dynamics 365 yet.', go: '#late' },
  { ask: 'What do your AI agents do?', words: 'agent agents ai claude llm automation approve person', say: 'One finds air leaks, one turns messy messages into work orders, and one watches stock. Code does the maths and a person approves. The AI mode has not been run live yet, the results come from rules and one machine learning model.', go: '#process' },
  { ask: 'What can you program in?', words: 'skills skill language languages python sql typescript javascript stack tools power bi excel', say: 'X++, Python, SQL, TypeScript and JavaScript, plus Power BI and Excel for reports. Each one is listed with a project that shows it.', go: '#skills' },
  { ask: 'What do you build for fun?', words: 'fun hobby game games 3d snake tennis train racing play', say: 'Small 3D worlds: a pencil racing game, a tennis final, a country railway station and a snake game. All four run in your browser.', go: '#all' },
  { ask: 'Did AI write this?', words: 'ai write wrote generated made page site built website code', say: 'AI coding tools helped with the code and text. The ideas and the decisions are mine. The page is plain HTML, CSS and JavaScript.', go: '#about' },
];
