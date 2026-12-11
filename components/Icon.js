// Daftar icon set: 24px grid, 2px strokes with round caps, drawn to match the notebook mark.
// Icons that point (chevrons, back) carry the class "flip" so they mirror in Arabic (RTL).

const P = {
  dashboard: <><path d="M3.5 10.5 12 3.5l8.5 7" /><path d="M5.5 9v11h13V9" /><path d="M10 20v-5.5h4V20" /></>,
  students: <><circle cx="9" cy="8" r="3.5" /><path d="M2.5 20c.8-3.6 3.3-5.5 6.5-5.5s5.7 1.9 6.5 5.5" /><path d="M16 4.6a3.5 3.5 0 0 1 0 6.8" /><path d="M18 14.6c1.9.7 3.1 2.5 3.5 5.4" /></>,
  groups: <><path d="M12 3.5 2.5 8.5 12 13.5l9.5-5z" /><path d="m2.5 12.5 9.5 5 9.5-5" /><path d="m2.5 16.5 9.5 5 9.5-5" /></>,
  attendance: <><rect x="4.5" y="4" width="15" height="17" rx="2" /><rect x="9" y="2.5" width="6" height="3.5" rx="1" /><path d="m8.5 13.5 2.5 2.5 4.5-5" /></>,
  payments: <><path d="M19 8V6.5A1.5 1.5 0 0 0 17.5 5h-12A2.5 2.5 0 0 0 3 7.5v10A2.5 2.5 0 0 0 5.5 20h12a1.5 1.5 0 0 0 1.5-1.5V16" /><path d="M21 10h-4.5a2 2 0 0 0 0 4H21z" /></>,
  teachers: <><path d="M2 9.5 12 4.5l10 5-10 5z" /><path d="M6 11.5v4.5c0 1.5 2.7 3 6 3s6-1.5 6-3v-4.5" /><path d="M22 9.5V15" /></>,
  staff: <><rect x="3" y="5" width="18" height="14" rx="2" /><circle cx="9" cy="10.5" r="2.2" /><path d="M5.8 16c.6-1.5 1.8-2.4 3.2-2.4s2.6.9 3.2 2.4" /><path d="M15 10h3.5M15 13.5h2.5" /></>,
  settings: <><path d="M4 6h9M17 6h3" /><circle cx="15" cy="6" r="2" /><path d="M4 12h3M11 12h9" /><circle cx="9" cy="12" r="2" /><path d="M4 18h11M19 18h1" /><circle cx="17" cy="18" r="2" /></>,
  more: <><rect x="4" y="4" width="6.5" height="6.5" rx="1.6" /><rect x="13.5" y="4" width="6.5" height="6.5" rx="1.6" /><rect x="4" y="13.5" width="6.5" height="6.5" rx="1.6" /><rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.6" /></>,
  plus: <path d="M12 5v14M5 12h14" />,
  search: <><circle cx="11" cy="11" r="6.5" /><path d="m20 20-4.2-4.2" /></>,
  edit: <><path d="M4 20h4L19 9l-4-4L4 16z" /><path d="m13.5 6.5 4 4" /></>,
  trash: <><path d="M4 7h16M10 3.5h4" /><path d="m6 7 1 13h10l1-13" /><path d="M10 11v5M14 11v5" /></>,
  chat: <><path d="M4 20l1.3-3.9A8 8 0 1 1 8.8 19z" /><path d="M9 10.5h6M9 13.5h3.5" /></>,
  phone: <path d="M5 4h3.5l1.5 4-2 1.5a10 10 0 0 0 6.5 6.5l1.5-2 4 1.5V19a1.5 1.5 0 0 1-1.6 1.5C10.6 20 4 13.4 3.5 5.6A1.5 1.5 0 0 1 5 4z" />,
  clock: <><circle cx="12" cy="12" r="8.5" /><path d="M12 7.5V12l3 2" /></>,
  calendar: <><rect x="3.5" y="5" width="17" height="15.5" rx="2" /><path d="M3.5 10h17M8 3v4M16 3v4" /></>,
  door: <><path d="M5.5 21V4.5A1.5 1.5 0 0 1 7 3h10a1.5 1.5 0 0 1 1.5 1.5V21" /><path d="M3 21h18M14.5 12.5v.01" /></>,
  back: <path className="flip" d="m15 18-6-6 6-6" />,
  next: <path className="flip" d="m9 18 6-6-6-6" />,
  receipt: <><path d="M6 3h12v18l-3-2-3 2-3-2-3 2z" /><path d="M9 8h6M9 12h6M9 16h3" /></>,
  copy: <><rect x="8.5" y="8.5" width="11.5" height="11.5" rx="2" /><path d="M15.5 8.5V5.5A1.5 1.5 0 0 0 14 4H5.5A1.5 1.5 0 0 0 4 5.5V14a1.5 1.5 0 0 0 1.5 1.5h3" /></>,
  print: <><path d="M7 9V3.5h10V9" /><rect x="3" y="9" width="18" height="8" rx="2" /><path d="M7 14h10v6.5H7z" /></>,
  logout: <><path d="M14.5 4H18a1.5 1.5 0 0 1 1.5 1.5v13A1.5 1.5 0 0 1 18 20h-3.5" /><path className="flip" d="m9.5 16-4-4 4-4M5.5 12h10" /></>,
  globe: <><circle cx="12" cy="12" r="8.5" /><path d="M3.5 12h17" /><path d="M12 3.5c2.3 2.4 3.5 5.2 3.5 8.5s-1.2 6.1-3.5 8.5c-2.3-2.4-3.5-5.2-3.5-8.5s1.2-6.1 3.5-8.5z" /></>,
  check: <path d="m5 12.5 4.5 4.5L19 7.5" />,
  x: <path d="M6.5 6.5l11 11M17.5 6.5l-11 11" />,
  book: <><path d="M12 6.5C10 5 7.5 4.5 4 4.5V19c3.5 0 6 .5 8 2 2-1.5 4.5-2 8-2V4.5c-3.5 0-6 .5-8 2z" /><path d="M12 6.5V21" /></>,
  alert: <><circle cx="12" cy="12" r="8.5" /><path d="M12 7.5v5.5M12 16.5v.01" /></>,
  cash: <><rect x="2.5" y="6" width="19" height="12" rx="2" /><circle cx="12" cy="12" r="2.6" /><path d="M6 9.5v.01M18 14.5v.01" /></>,
  card: <><rect x="2.5" y="5.5" width="19" height="13" rx="2" /><path d="M2.5 10h19M6.5 14.5h3" /></>,
  mobile: <><rect x="6.5" y="2.5" width="11" height="19" rx="2" /><path d="M11 18h2" /></>,
  mail: <><rect x="3" y="5" width="18" height="14" rx="2" /><path d="m3.5 6.5 8.5 6 8.5-6" /></>,
  lock: <><rect x="5" y="10.5" width="14" height="10" rx="2" /><path d="M8 10.5V7.5a4 4 0 0 1 8 0v3" /></>,
  school: <><path d="M3 21h18" /><path d="M5 21V10l7-5 7 5v11" /><path d="M10 21v-5h4v5" /><path d="M12 10.5v.01" /></>,
  userPlus: <><circle cx="9" cy="8" r="3.8" /><path d="M2.5 20.5c.9-3.7 3.4-5.8 6.5-5.8 1.4 0 2.6.4 3.6 1.1" /><path d="M18 14v6M15 17h6" /></>,
  sigma: <path d="M18 7V4.5H6l6.5 7.5L6 19.5h12V17" />,
  atom: <><circle cx="12" cy="12" r="1.2" /><ellipse cx="12" cy="12" rx="9" ry="3.6" /><ellipse cx="12" cy="12" rx="9" ry="3.6" transform="rotate(60 12 12)" /><ellipse cx="12" cy="12" rx="9" ry="3.6" transform="rotate(120 12 12)" /></>,
  flask: <><path d="M9 3h6" /><path d="M10 3v6l-5.2 9.3A1.8 1.8 0 0 0 6.4 21h11.2a1.8 1.8 0 0 0 1.6-2.7L14 9V3" /><path d="M7.5 15h9" /></>,
  languages: <><path d="M4 5h8M8 3v2" /><path d="M5.5 5c.6 3 2.7 5.4 5.5 6.5" /><path d="M10.5 5c-.6 3-2.7 5.4-5.5 6.5" /><path d="m12 21 4.5-10 4.5 10M13.6 17.5h5.8" /></>,
  lightbulb: <><path d="M9 18h6M10 21h4" /><path d="M12 3a6 6 0 0 0-3.6 10.8c.7.6 1.1 1.4 1.1 2.2h5c0-.8.4-1.6 1.1-2.2A6 6 0 0 0 12 3z" /></>,
  monitor: <><rect x="3" y="4" width="18" height="12" rx="2" /><path d="M8 20h8M12 16v4" /></>,
  palette: <><path d="M12 3.5a8.5 8.5 0 0 0 0 17c1.2 0 1.8-.8 1.8-1.7 0-1.2-1-1.6-1-2.6 0-.9.7-1.7 1.7-1.7h2.2a3.8 3.8 0 0 0 3.8-3.8C20.5 6.6 16.7 3.5 12 3.5z" /><path d="M7.5 11.5v.01M9.5 7.5v.01M14.5 7.5v.01" /></>,
  sun: <><circle cx="12" cy="12" r="4" /><path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4" /></>,
  moon: <path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z" />,
  sparkle: <path d="M12 3.5l1.7 5 5 1.7-5 1.7-1.7 5-1.7-5-5-1.7 5-1.7z" />,
  expenses: <><path d="M5 3.5h14v17l-2.5-1.5-2.5 1.5-2-1.5-2 1.5-2.5-1.5L5 20.5z" /><path d="M9 9.5h6" /><path d="M12 6.5v6M9.5 15.5h5" /></>,
  cards: <><rect x="3.5" y="3.5" width="6.5" height="6.5" rx="1" /><rect x="14" y="3.5" width="6.5" height="6.5" rx="1" /><rect x="3.5" y="14" width="6.5" height="6.5" rx="1" /><path d="M14 14h2.5v2.5H14zM18 18h2.5v2.5H18zM14 20.5v.01M20.5 14v.01" /></>,
  upload: <><path d="M12 15V4M7.5 8.5 12 4l4.5 4.5" /><path d="M4 15v3.5A1.5 1.5 0 0 0 5.5 20h13a1.5 1.5 0 0 0 1.5-1.5V15" /></>,
  scan: <><path d="M4 8V5.5A1.5 1.5 0 0 1 5.5 4H8M16 4h2.5A1.5 1.5 0 0 1 20 5.5V8M20 16v2.5a1.5 1.5 0 0 1-1.5 1.5H16M8 20H5.5A1.5 1.5 0 0 1 4 18.5V16" /><path d="M4 12h16" /></>,
  link: <><path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1" /><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1" /></>,
  send: <><path className="flip" d="M20.5 3.5 10 14" /><path className="flip" d="m20.5 3.5-6.5 17-4-6.5-6.5-4z" /></>,
  refresh: <><path d="M19.5 12a7.5 7.5 0 1 1-2.2-5.3" /><path d="M19.5 4v4h-4" /></>,
};

export default function Icon({ name, size = 20, className = "", label }) {
  return (
    <svg
      className={`ic ${className}`}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden={label ? undefined : true}
      role={label ? "img" : undefined}
      aria-label={label}
      focusable="false"
    >
      {P[name] || P.book}
    </svg>
  );
}

// Picks an icon from a group's subject, in French, Arabic or English, so each group card reads at a glance.
const SUBJECTS = [
  ["sigma", /math|رياض|حساب|algebr|calcul/i],
  ["atom", /phys|فيزي|chimi|كيمي/i],
  ["flask", /scien|svt|bio|علوم|طبيع/i],
  ["languages", /fran|angl|anglais|english|arab|عرب|فرنس|انجليز|إنجليز|langue|لغة|allem|espag|tamazi|أمازيغ/i],
  ["globe", /hist|géo|geo|تاريخ|جغراف/i],
  ["lightbulb", /philo|فلسف/i],
  ["monitor", /info|code|programm|إعلام|حاسوب/i],
  ["palette", /dessin|art|رسم|music|musique|موسيق/i],
];
export const subjectIcon = (subject = "") => (SUBJECTS.find(([, re]) => re.test(subject)) || ["book"])[0];
