// Набір іконок (24×24, stroke). Вбудовується в кожну сторінку як SVG-спрайт.
const s = (d) => d;
export const icons = {
  arrow: s('<path d="M5 12h14M13 6l6 6-6 6"/>'),
  'arrow-ur': s('<path d="M7 17L17 7M8.5 7H17v8.5"/>'),
  'arrow-left': s('<path d="M19 12H5M11 6l-6 6 6 6"/>'),
  chevron: s('<path d="M6 9l6 6 6-6"/>'),
  'chevron-r': s('<path d="M9 6l6 6-6 6"/>'),
  'chevron-l': s('<path d="M15 6l-6 6 6 6"/>'),
  phone: s('<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2"/>'),
  mail: s('<rect x="3" y="5" width="18" height="14" rx="1"/><path d="M3 7l9 6 9-6"/>'),
  pin: s('<path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>'),
  clock: s('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>'),
  telegram: s('<path d="M21 4L3 11l6 2.2M21 4l-3 16-9-6.8M21 4L9 13.2V19l3-3.3"/>'),
  instagram: s('<rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r=".6" fill="currentColor"/>'),
  facebook: s('<path d="M14 8h3V4h-3a4 4 0 0 0-4 4v3H7v4h3v6h4v-6h3l1-4h-4V8z"/>'),
  menu: s('<path d="M4 7h16M4 12h16M4 17h10"/>'),
  close: s('<path d="M6 6l12 12M18 6L6 18"/>'),
  check: s('<path d="M5 12.5l4.5 4.5L19 7"/>'),
  plus: s('<path d="M12 5v14M5 12h14"/>'),
  search: s('<circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/>'),
  filter: s('<path d="M4 6h16M7 12h10M10 18h4"/>'),
  fuel: s('<path d="M4 21V5a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v16M3 21h12M4 10h10M14 8l3 0a2 2 0 0 1 2 2v6a1.5 1.5 0 0 0 3 0V9l-3-3"/>'),
  engine: s('<path d="M4 10v6M4 13h2M6 9h3l1-2h4l1 2h3v3h2v-2h1v6h-1v-2h-2v3l-2 2H9l-3-3V9z"/>'),
  gearbox: s('<circle cx="5" cy="5" r="1.6"/><circle cx="12" cy="5" r="1.6"/><circle cx="19" cy="5" r="1.6"/><circle cx="5" cy="19" r="1.6"/><circle cx="12" cy="19" r="1.6"/><path d="M5 6.6v10.8M12 6.6v10.8M19 6.6V12H5"/>'),
  drive: s('<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="2.2"/><path d="M12 3v6.8M4.5 15.5l5.6-2.3M19.5 15.5l-5.6-2.3"/>'),
  road: s('<path d="M8 3L4 21M16 3l4 18M12 4v2.5M12 10.5v3M12 17.5V20"/>'),
  calendar: s('<rect x="3.5" y="5" width="17" height="15.5" rx="1"/><path d="M3.5 10h17M8 3v4M16 3v4"/>'),
  hash: s('<path d="M5 9h15M4 15h15M10 3L8 21M16 3l-2 18"/>'),
  power: s('<path d="M13 3L5 14h6l-1 7 8-11h-6l1-7z"/>'),
  bolt: s('<path d="M13 3L5 14h6l-1 7 8-11h-6l1-7z"/>'),
  camera: s('<path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/>'),
  shield: s('<path d="M12 3l8 3v6c0 4.5-3.4 8-8 9-4.6-1-8-4.5-8-9V6z"/><path d="M8.5 12l2.5 2.5 4.5-5"/>'),
  ship: s('<path d="M3 15l2 5h14l2-5-9-3-9 3zM6 13.5V8h12v5.5M12 4v4M9 8V6h6v2"/>'),
  wrench: s('<path d="M14.5 6.5a4 4 0 0 0 5 5L21 13l-8 8-3-3 8-8M14.5 6.5L13 5a4 4 0 0 0-5.5 5.5L3 15l3 3 4.5-4.5"/>'),
  key: s('<circle cx="8" cy="15" r="4"/><path d="M11 12l9-9M17 6l3 3M15 8l2 2"/>'),
  users: s('<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0M16 4.5a3.5 3.5 0 0 1 0 7M18 14a6.5 6.5 0 0 1 3.5 6"/>'),
  car: s('<path d="M3 16v-4l2.5-5.5h13L21 12v4M3 16h18v3h-3v-3M6 16v3H3"/><circle cx="7.5" cy="13" r="1"/><circle cx="16.5" cy="13" r="1"/><path d="M5 11h14"/>'),
  anchor: s('<circle cx="12" cy="5" r="2"/><path d="M12 7v14M7 11h10M4 14a8 8 0 0 0 16 0"/>'),
  doc: s('<path d="M6 3h8l4 4v14H6zM14 3v4h4M9 12h6M9 16h6"/>'),
  coins: s('<ellipse cx="9" cy="7" rx="6" ry="2.5"/><path d="M3 7v4c0 1.4 2.7 2.5 6 2.5s6-1.1 6-2.5V7M3 11v4c0 1.4 2.7 2.5 6 2.5 1 0 1.9-.1 2.7-.3"/><ellipse cx="16" cy="15" rx="5" ry="2.2"/><path d="M11 15v3.5c0 1.2 2.2 2.2 5 2.2s5-1 5-2.2V15"/>'),
  briefcase: s('<rect x="3" y="7" width="18" height="13" rx="1"/><path d="M9 7V4h6v3M3 13h18"/>'),
  chat: s('<path d="M4 5h16v11H9l-5 4z"/>'),
  globe: s('<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 2.5 3.5 5.5 3.5 9s-1 6.5-3.5 9c-2.5-2.5-3.5-5.5-3.5-9s1-6.5 3.5-9z"/>'),
  grad: s('<path d="M2 9l10-5 10 5-10 5zM6 11v5c3 2.5 9 2.5 12 0v-5M22 9v6"/>'),
  megaphone: s('<path d="M3 10v4h3l7 4V6L6 10zM16 9a4 4 0 0 1 0 6M18.5 6.5a7.5 7.5 0 0 1 0 11"/>'),
  building: s('<path d="M4 21V4h11v17M15 9h5v12M2 21h20M8 8h3M8 12h3M8 16h3"/>'),
  handshake: s('<path d="M2 12l4-4 4 2 3-2 4 1 5 3M6 8l-4 4 6 6 2-1 2 2 2-1 2 1 4-5M10 10l-2 3"/>'),
  expand: s('<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>'),
  external: s('<path d="M14 4h6v6M20 4l-9 9M18 14v6H4V6h6"/>'),
  route: s('<circle cx="6" cy="18" r="2.5"/><circle cx="18" cy="6" r="2.5"/><path d="M8.5 18H15a3 3 0 0 0 0-6H9a3 3 0 0 1 0-6h6.5"/>'),
};

export function sprite() {
  return `<svg xmlns="http://www.w3.org/2000/svg" style="position:absolute;width:0;height:0;overflow:hidden" aria-hidden="true" focusable="false"><defs><linearGradient id="g-gold" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ff9a00"/><stop offset=".45" stop-color="#fdf0ad"/><stop offset="1" stop-color="#bf8337" stop-opacity=".2"/></linearGradient><linearGradient id="g-fade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".16"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient></defs>${Object.entries(icons)
    .map(([k, v]) => `<symbol id="i-${k}" viewBox="0 0 24 24" fill="none" stroke="currentColor">${v}</symbol>`)
    .join('')}</svg>`;
}

export const ic = (name, cls = '') => `<svg class="ic${cls ? ' ' + cls : ''}" aria-hidden="true"><use href="#i-${name}"/></svg>`;
