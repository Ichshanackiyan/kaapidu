// Inline SVG icon set (stroke style, currentColor). No emoji UI icons.
const P = {
  shield: <><path d="M12 3l7 3v5c0 4.5-3 8.5-7 10-4-1.5-7-5.5-7-10V6l7-3z" /><path d="M9 12l2 2 4-4" /></>,
  heart: <path d="M12 20.5S4 15.5 4 9.8A4.6 4.6 0 0 1 12 7a4.6 4.6 0 0 1 8 2.8c0 5.7-8 10.7-8 10.7z" />,
  car: <><path d="M4 16l1.5-6A2 2 0 0 1 7.4 8.5h9.2a2 2 0 0 1 1.9 1.5L20 16" /><path d="M3 16h18v4h-2.5M3 20h2.5" /><circle cx="7.5" cy="18" r="1.8" /><circle cx="16.5" cy="18" r="1.8" /><path d="M9.3 18h5.4" /></>,
  bike: <><circle cx="5.5" cy="16.5" r="3.5" /><circle cx="18.5" cy="16.5" r="3.5" /><path d="M5.5 16.5L9 9h4l2.5 7.5M9 9H6.5M13 9l1.5-3H17" /></>,
  plane: <path d="M3 11l18-7-5 16-4.5-6L6 16.5 7 12 3 11z" />,
  home: <><path d="M4 11l8-7 8 7" /><path d="M6 9.5V20h12V9.5" /><path d="M10 20v-5h4v5" /></>,
  chart: <><path d="M4 4v16h16" /><path d="M7 15l4-5 3 3 5-7" /></>,
  briefcase: <><rect x="3" y="8" width="18" height="12" rx="2" /><path d="M9 8V6a3 3 0 0 1 6 0v2M3 13h18" /></>,
  paw: <><circle cx="6" cy="10" r="1.8" /><circle cx="10" cy="6.5" r="1.8" /><circle cx="15" cy="6.5" r="1.8" /><circle cx="18.5" cy="10.5" r="1.8" /><path d="M12.5 12c3 0 5.5 2.4 5.5 5 0 1.7-1.3 3-3 3-1 0-1.6-.4-2.5-.4s-1.5.4-2.5.4c-1.7 0-3-1.3-3-3 0-2.6 2.5-5 5.5-5z" /></>,
  lock: <><rect x="5" y="11" width="14" height="9" rx="2" /><path d="M8 11V8a4 4 0 0 1 8 0v3" /><circle cx="12" cy="15.5" r="1.4" /></>,
  ship: <><path d="M4 15h16l-2 5H6l-2-5z" /><path d="M12 15V5M12 5l6 7H12M12 8L7.5 13H12" /></>,
  flame: <path d="M12 3s5 4.5 5 9.5A5 5 0 0 1 7 12.5C7 9 9.5 7 10.5 5c.8 1.6 1.8 2.4 3 2.8C13 6 12.4 4.4 12 3z" />,
  users: <><circle cx="9" cy="8.5" r="3.5" /><path d="M3 20c.8-3.4 3-5 6-5s5.2 1.6 6 5" /><path d="M16 5.6a3.5 3.5 0 0 1 0 5.9M18.5 15.4c1.4.7 2.3 2.2 2.7 4.6" /></>,
  file: <><path d="M7 3h7l4 4v14H7z" /><path d="M14 3v4h4M10 12h5M10 16h5" /></>,
  phone: <path d="M5 4h4l1.5 5L8 11a13 13 0 0 0 5 5l2-2.5L20 15v4a2 2 0 0 1-2.2 2A17 17 0 0 1 3 6.2 2 2 0 0 1 5 4z" />,
  check: <path d="M4.5 12.5l5 5L19.5 7" />,
  x: <path d="M6 6l12 12M18 6L6 18" />,
  star: <path d="M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8L3.5 9.7l5.9-.9L12 3.5z" />,
  calculator: <><rect x="6" y="3" width="12" height="18" rx="2" /><path d="M9 7h6" /><path d="M9 12h.01M12 12h.01M15 12h.01M9 15.5h.01M12 15.5h.01M15 15.5h.01" /></>,
  umbrella: <><path d="M12 3a8 8 0 0 1 8 8H4a8 8 0 0 1 8-8z" /><path d="M12 11v6a2.5 2.5 0 0 0 5 0" /></>,
  coin: <><circle cx="12" cy="12" r="8.5" /><path d="M9.5 8h5M9.5 10.8h5M10 8c2.8 0 4 1.2 4 2.8S12.6 13.6 9.8 13.6L14 16.5" /></>,
  child: <><circle cx="12" cy="6" r="3" /><path d="M12 9v5M7 11.5c1.7 1 3.3 1.5 5 1.5s3.3-.5 5-1.5M12 14l-3 6M12 14l3 6" /></>,
  retirement: <><circle cx="12" cy="12" r="4" /><path d="M12 3v2.5M12 18.5V21M3 12h2.5M18.5 12H21M5.6 5.6l1.8 1.8M16.6 16.6l1.8 1.8M18.4 5.6l-1.8 1.8M7.4 16.6l-1.8 1.8" /></>,
  search: <><circle cx="11" cy="11" r="6.5" /><path d="M16 16l5 5" /></>,
  menu: <path d="M4 7h16M4 12h16M4 17h16" />,
  chevron: <path d="M6 9.5l6 6 6-6" />,
  arrow: <path d="M4 12h15M14 6l6 6-6 6" />,
  scale: <><path d="M12 4v16M6 20h12" /><path d="M12 6H5m7 0h7" /><path d="M5 6l-2.5 6a3.5 3.5 0 0 0 5 0L5 6zM19 6l-2.5 6a3.5 3.5 0 0 0 5 0L19 6z" /></>,
  bolt: <path d="M13 3L5 13.5h5L9.5 21 18 10h-5.5L13 3z" />,
  handshake: <><path d="M8 12l-4.5-3L6 5.5 10 8h4l4-2.5L20.5 9 16 12" /><path d="M8 12l3.5 3.5a2 2 0 0 0 2.8 0L16 14M8 12l-1.8 1.8a1.8 1.8 0 0 0 2.5 2.5" /></>,
  globe: <><circle cx="12" cy="12" r="8.5" /><path d="M3.5 12h17M12 3.5c2.6 2.3 3.9 5.2 3.9 8.5s-1.3 6.2-3.9 8.5c-2.6-2.3-3.9-5.2-3.9-8.5S9.4 5.8 12 3.5z" /></>,
  mail: <><rect x="3.5" y="5.5" width="17" height="13" rx="2" /><path d="M4 7l8 6 8-6" /></>,
  pin: <><path d="M12 21s7-6.2 7-11a7 7 0 1 0-14 0c0 4.8 7 11 7 11z" /><circle cx="12" cy="10" r="2.6" /></>,
  clock: <><circle cx="12" cy="12" r="8.5" /><path d="M12 7.5V12l3.5 2" /></>,
  doc: <><path d="M7 3h7l4 4v14H7z" /><path d="M14 3v4h4M9.5 13l2 2 3.5-4" /></>,
};
const ALIAS = { life: 'shield', health: 'heart', motor: 'car', twoWheeler: 'bike', 'two-wheeler': 'bike', investment: 'chart', business: 'briefcase', pet: 'paw', cyber: 'lock', marine: 'ship', fire: 'flame', family: 'users', women: 'users', senior: 'users', maternity: 'child', education: 'child', pension: 'retirement', money: 'coin', savings: 'coin', accident: 'umbrella', critical: 'heart', hospital: 'heart' };
export default function Icon({ name, size = 22, className = '' }) {
  const key = P[name] ? name : ALIAS[name] || 'shield';
  return (
    <svg className={`icon ${className}`} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{P[key]}</svg>
  );
}
export const iconForCategory = (key) => ({ term: 'shield', health: 'heart', investment: 'chart', car: 'car', bike: 'bike', travel: 'plane', home: 'home', pet: 'paw', cyber: 'lock', business: 'briefcase' }[key] || 'shield');
