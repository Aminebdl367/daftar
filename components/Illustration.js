// Small classroom scenes for sign-in, greetings and empty states.
// Drawn only with the design-system tokens (classes in globals.css), so they follow light and dark themes.
// The yellow highlighter is left out on purpose: it stays reserved for one key element per screen.

const scenes = {
  // A chalkboard with letters in both scripts and numbers: the "educational" picture.
  board: (
    <>
      <rect className="i-soft" x="6" y="100" width="148" height="10" rx="5" />
      <rect className="i-line" x="16" y="10" width="128" height="82" rx="10" />
      <rect className="i-ink" x="20" y="14" width="120" height="74" rx="7" />
      <text className="i-chalk" x="32" y="40" fontSize="15" fontWeight="700">A b c</text>
      <text className="i-chalk" x="128" y="40" fontSize="16" fontWeight="700" textAnchor="end" direction="rtl">أ ب ت</text>
      <text className="i-chalk" x="32" y="70" fontSize="14" fontWeight="500">1 + 2 = 3</text>
      <path className="i-chalk-s" d="M98 64l6 6 12-13" />
      <rect className="i-line" x="40" y="88" width="80" height="5" rx="2.5" />
      <rect className="i-card" x="50" y="85" width="12" height="4" rx="2" />
      <rect className="i-card i-stroke" x="112" y="72" width="34" height="34" rx="4" />
      <rect className="i-ink" x="112" y="72" width="8" height="34" rx="3" />
      <rect className="i-line" x="125" y="82" width="15" height="3" rx="1.5" />
      <rect className="i-line" x="125" y="89" width="11" height="3" rx="1.5" />
      <rect className="i-line" x="125" y="96" width="14" height="3" rx="1.5" />
    </>
  ),
  // An open register with ruled lines, a tick and a pencil: students and attendance.
  notebook: (
    <>
      <rect className="i-soft" x="14" y="102" width="132" height="9" rx="4.5" />
      <path className="i-card i-stroke" d="M80 26c-14-8-34-10-56-8v76c22-2 42 0 56 8z" />
      <path className="i-card i-stroke" d="M80 26c14-8 34-10 56-8v76c-22-2-42 0-56 8z" />
      <path className="i-line-s" d="M34 38c14-1 26 0 36 4M34 52c14-1 26 0 36 4M34 66c14-1 26 0 36 4M34 80c14-1 26 0 36 4" />
      <path className="i-line-s" d="M90 42c10-4 22-5 36-4M90 56c10-4 22-5 36-4M90 70c10-4 22-5 36-4" />
      <circle className="i-paid" cx="112" cy="82" r="11" />
      <path className="i-ok-s" d="M106.5 82.5l4 4 7.5-8" />
      <g transform="rotate(-35 128 40)">
        <rect className="i-due i-stroke" x="122" y="12" width="12" height="52" rx="3" />
        <path className="i-ink" d="M122 64h12l-6 11z" />
      </g>
    </>
  ),
  // A calendar page: no session today.
  calendar: (
    <>
      <rect className="i-soft" x="20" y="102" width="120" height="9" rx="4.5" />
      <rect className="i-card i-stroke" x="38" y="18" width="84" height="80" rx="10" />
      <path className="i-ink" d="M38 28a10 10 0 0 1 10-10h64a10 10 0 0 1 10 10v10H38z" />
      <rect className="i-line" x="56" y="10" width="6" height="16" rx="3" />
      <rect className="i-line" x="98" y="10" width="6" height="16" rx="3" />
      <g className="i-line">
        <rect x="50" y="48" width="12" height="10" rx="3" /><rect x="68" y="48" width="12" height="10" rx="3" /><rect x="86" y="48" width="12" height="10" rx="3" />
        <rect x="50" y="64" width="12" height="10" rx="3" /><rect x="86" y="64" width="12" height="10" rx="3" /><rect x="104" y="64" width="8" height="10" rx="3" />
        <rect x="50" y="80" width="12" height="10" rx="3" /><rect x="68" y="80" width="12" height="10" rx="3" />
      </g>
      <rect className="i-soft" x="66" y="62" width="16" height="14" rx="4" />
      <path className="i-ink-s" d="M130 30l2.5 7 7 2.5-7 2.5-2.5 7-2.5-7-7-2.5 7-2.5z" />
    </>
  ),
  // A receipt with a green tick: everyone has paid.
  done: (
    <>
      <rect className="i-soft" x="24" y="102" width="112" height="9" rx="4.5" />
      <path className="i-card i-stroke" d="M48 12h64v90l-8-5-8 5-8-5-8 5-8-5-8 5-8-5-8 5z" />
      <rect className="i-line" x="60" y="26" width="40" height="5" rx="2.5" />
      <rect className="i-line" x="60" y="38" width="30" height="5" rx="2.5" />
      <rect className="i-line" x="60" y="50" width="36" height="5" rx="2.5" />
      <circle className="i-paid" cx="104" cy="74" r="20" />
      <path className="i-ok-s" d="M95 74.5l6 6 12-13" />
      <path className="i-ink-s" d="M30 34l2 5.5 5.5 2-5.5 2-2 5.5-2-5.5-5.5-2 5.5-2z" />
    </>
  ),
  // Books and a graduation cap: teachers.
  cap: (
    <>
      <rect className="i-soft" x="20" y="102" width="120" height="9" rx="4.5" />
      <rect className="i-ink" x="34" y="84" width="92" height="16" rx="4" />
      <rect className="i-due i-stroke" x="42" y="68" width="80" height="16" rx="4" />
      <rect className="i-paid i-stroke" x="38" y="52" width="84" height="16" rx="4" />
      <rect className="i-line" x="48" y="58" width="30" height="4" rx="2" />
      <path className="i-ink" d="M80 14l46 18-46 18-46-18z" />
      <path className="i-ink" d="M58 38v10c6 5 14 7 22 7s16-2 22-7V38l-22 9z" />
      <path className="i-ink-s" d="M120 34v16" />
      <circle className="i-ink" cx="120" cy="52" r="3.5" />
    </>
  ),
  // A school building: create your centre.
  school: (
    <>
      <rect className="i-soft" x="10" y="102" width="140" height="9" rx="4.5" />
      <path className="i-card i-stroke" d="M30 102V54l50-30 50 30v48z" />
      <path className="i-ink" d="M22 56L80 20l58 36-6 6-52-32-52 32z" />
      <rect className="i-soft" x="68" y="76" width="24" height="26" rx="4" />
      <circle className="i-line" cx="80" cy="50" r="9" />
      <path className="i-ink-s" d="M80 45v5l3 2" />
      <rect className="i-soft" x="40" y="66" width="16" height="14" rx="3" />
      <rect className="i-soft" x="104" y="66" width="16" height="14" rx="3" />
      <path className="i-ink-s" d="M80 20V6" />
      <path className="i-paid" d="M81 6h16l-4 5 4 5H81z" />
    </>
  ),
};

export default function Illustration({ name = "board", className = "", height = 120 }) {
  return (
    <svg className={`illu ${className}`} viewBox="0 0 160 120" height={height} aria-hidden="true" focusable="false">
      {scenes[name] || scenes.board}
    </svg>
  );
}

// The Daftar mark (same drawing as the app icon), for the header and the sign-in card.
// On the blue header (reversed), the cover becomes a light tint so the page still stands out.
export function Mark({ size = 36, reversed = false }) {
  return (
    <svg className="mark" width={size} height={size} viewBox="0 0 512 512" aria-hidden="true" focusable="false">
      <rect width="512" height="512" rx="112" fill={reversed ? "rgba(255,255,255,.16)" : "#1f3a8a"} />
      <rect x="132" y="104" width="248" height="304" rx="28" fill="#fff" />
      <rect x="132" y="104" width="44" height="304" rx="14" fill="#ffd43b" />
      <path d="M214 186h122M214 242h122M214 298h80" stroke="#1f3a8a" strokeWidth="22" strokeLinecap="round" />
    </svg>
  );
}
