const GH = 'https://github.com/faizalam70806/';

// Display order on the bounty board. Demo URLs are shared with the project index.
export const posters = ['xforge', 'studio', 'racing', 'station', 'ryvex', 'update', 'tennis', 'snake'];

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

