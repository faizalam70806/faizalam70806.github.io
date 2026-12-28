// A little straw-hat flag for the masthead and the favicon.
const flag = `<g stroke="#171714" stroke-width="3.3" stroke-linejoin="round" fill="#fff9e9">
<path id="bone" d="M12 48 51 12Q52 4 58 7Q62 10 59 14Q67 22 56 23L16 54Q16 62 10 60Q6 59 7 55Q-1 53 4 47Q8 44 12 48Z"/>
<use href="#bone" transform="translate(64 0) scale(-1 1)"/>
<path d="M22 40v11q10 9 20 0V40M28 45v9m8-9v9"/>
<ellipse cx="32" cy="31" rx="19" ry="16"/>
<circle cx="23" cy="32" r="5" fill="#171714"/><circle cx="41" cy="32" r="5" fill="#171714"/>
<path d="m32 39 1 1h-2Z"/>
<path fill="#ffca42" d="M12 22Q12 3 32 3t20 19Z"/>
<path fill="#df3724" d="M12 22l1-7h38l1 7Z"/>
<ellipse cx="32" cy="22" rx="30" ry="3" fill="#ffca42"/>
</g>`;
export const mark = `<svg viewBox="0 0 64 64" aria-hidden="true">${flag}</svg>`;
export const icon = mark.replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" ');
