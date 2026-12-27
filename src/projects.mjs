// Every fact here comes from the README of the project. `number` is a real one from it.
const GH = 'https://github.com/faizalam70806/';

export const sheets = [
  { name: 'XFORGE++', href: '#xforge', art: 'forge', number: '743', of: 'snippets match the real X++ compiler', tilt: -5, tape: 'red' },
  { name: 'XFORGE Studio', href: '#studio', art: 'tables', number: '6,023', of: 'F&O tables to explore', tilt: 4, tape: 'blue' },
  { name: 'Late deliveries', href: '#late', art: 'ship', number: '22', of: 'offline checks pass, for an X++ extension', tilt: 3.5, tape: 'orange' },
  { name: 'Air leaks', href: '#leaks', art: 'tank', number: '2 of 2', of: 'test leaks caught, with 5 false alarms', tilt: -3, tape: 'violet' },
];

export const xforge = {
  live: 'https://faizalam70806.github.io/xforge/',
  code: `${GH}xforge`,
  steps: [
    { id: 'write', title: 'Write', text: 'An editor with X++ colours and suggestions. No Dynamics 365 environment and no login.', alt: 'The XFORGE++ editor with nine lines of X++ that add up the price of three cups of tea. The last line is underlined in red.' },
    { id: 'fix', title: 'Fix', text: 'Errors come in plain words. A habit from Java, like System.out.println, gets a button that repairs the line.', alt: 'The error list says: X++ shows a line of text with info. Beside it is the button Change to info.' },
    { id: 'run', title: 'Run', text: 'The program runs in your browser. No server gets your code.', alt: 'The repaired program has run. The Infolog says: 3 cups of tea cost 7.50.' },
    { id: 'debug', title: 'Debug', text: 'F10 goes through the program line by line, and each value that changes lights up.', alt: 'The debugger has stopped at the loop. The Variables view shows total 7.5, marked as changed, and cup 3.' },
  ],
};
