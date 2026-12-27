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
      <text className="i-chalk" x="128" y="40" fontSize="16" fontWeight="700" textAnchor="start" direction="rtl">أ ب ت</text>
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
  // A wallet with coins and a small chart: expenses and profit.
  wallet: (
    <>
      <rect className="i-soft" x="14" y="102" width="132" height="9" rx="4.5" />
      <rect className="i-line" x="98" y="62" width="10" height="34" rx="3" />
      <rect className="i-paid i-stroke" x="112" y="44" width="10" height="52" rx="3" />
      <rect className="i-ink" x="126" y="28" width="10" height="68" rx="3" />
      <path className="i-ink-s" d="M98 50l12-12 10 6 18-20" />
      <path className="i-ink" d="M22 46a10 10 0 0 1 10-10h50a10 10 0 0 1 10 10v8H22z" />
      <rect className="i-card i-stroke" x="22" y="48" width="70" height="50" rx="10" />
      <rect className="i-soft" x="64" y="62" width="30" height="20" rx="6" />
      <circle className="i-ink" cx="74" cy="72" r="3.5" />
      <circle className="i-due i-stroke" cx="40" cy="30" r="10" />
      <circle className="i-due i-stroke" cx="56" cy="22" r="8" />
      <path className="i-ink-s" d="M40 26v8M56 19v6" />
    </>
  ),
  // A spreadsheet going up into the register: importing a list.
  sheet: (
    <>
      <rect className="i-soft" x="14" y="102" width="132" height="9" rx="4.5" />
      <rect className="i-card i-stroke" x="18" y="22" width="78" height="76" rx="8" />
      <path className="i-paid" d="M18 30a8 8 0 0 1 8-8h62a8 8 0 0 1 8 8v8H18z" />
      <path className="i-line-s" d="M18 54h78M18 70h78M18 86h78M44 38v60M70 38v60" style={{ strokeWidth: 2 }} />
      <rect className="i-line" x="24" y="44" width="14" height="5" rx="2.5" />
      <rect className="i-line" x="50" y="60" width="14" height="5" rx="2.5" />
      <rect className="i-line" x="24" y="76" width="14" height="5" rx="2.5" />
      <circle className="i-ink" cx="116" cy="44" r="18" />
      <path className="i-chalk-s" d="M116 53V35M108 42l8-8 8 8" />
      <path className="i-card i-stroke" d="M104 74h28a4 4 0 0 1 4 4v20h-36V78a4 4 0 0 1 4-4z" />
      <rect className="i-ink" x="100" y="74" width="8" height="24" rx="3" />
      <rect className="i-line" x="112" y="82" width="18" height="3" rx="1.5" />
      <rect className="i-line" x="112" y="89" width="13" height="3" rx="1.5" />
    </>
  ),
  // A student card with its QR code: cards and scanning.
  idcard: (
    <>
      <rect className="i-soft" x="14" y="102" width="132" height="9" rx="4.5" />
      <rect className="i-line" x="28" y="20" width="104" height="66" rx="9" transform="rotate(-6 80 53)" />
      <rect className="i-card i-stroke" x="24" y="30" width="112" height="68" rx="9" />
      <path className="i-ink" d="M24 39a9 9 0 0 1 9-9h94a9 9 0 0 1 9 9v5H24z" />
      <circle className="i-soft" cx="46" cy="66" r="12" />
      <circle className="i-ink" cx="46" cy="62" r="4.5" />
      <path className="i-ink" d="M38 74c1.5-4 4.5-6 8-6s6.5 2 8 6z" />
      <rect className="i-line" x="64" y="58" width="26" height="5" rx="2.5" />
      <rect className="i-line" x="64" y="68" width="18" height="5" rx="2.5" />
      <g className="i-ink">
        <rect x="100" y="52" width="26" height="26" rx="2" style={{ fill: "var(--card)", stroke: "var(--line)", strokeWidth: 2 }} />
        <rect x="104" y="56" width="7" height="7" rx="1" /><rect x="115" y="56" width="7" height="7" rx="1" /><rect x="104" y="67" width="7" height="7" rx="1" />
        <rect x="115" y="67" width="3" height="3" /><rect x="119" y="71" width="3" height="3" />
      </g>
      <path className="i-ok-s" d="M100 88h26" style={{ strokeWidth: 3 }} />
    </>
  ),
  // A phone with a chat: the parent link and WhatsApp reminders.
  phone: (
    <>
      <rect className="i-soft" x="20" y="102" width="120" height="9" rx="4.5" />
      <rect className="i-ink" x="50" y="8" width="60" height="96" rx="12" />
      <rect className="i-card" x="55" y="16" width="50" height="78" rx="6" />
      <path className="i-soft" d="M60 26h32a4 4 0 0 1 4 4v10a4 4 0 0 1-4 4H66l-6 5z" />
      <rect className="i-line" x="66" y="31" width="24" height="3" rx="1.5" />
      <rect className="i-line" x="66" y="37" width="16" height="3" rx="1.5" />
      <path className="i-paid" d="M100 54H70a4 4 0 0 0-4 4v12a4 4 0 0 0 4 4h24l6 5z" />
      <path className="i-ok-s" d="M76 64l4 4 8-8" style={{ strokeWidth: 3 }} />
      <rect className="i-line" x="74" y="98" width="12" height="3" rx="1.5" />
      <circle className="i-due i-stroke" cx="124" cy="34" r="12" />
      <path className="i-ink-s" d="M124 28v6l4 3" />
      <path className="i-ink-s" d="M30 40l2 5.5 5.5 2-5.5 2-2 5.5-2-5.5-5.5-2 5.5-2z" />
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
