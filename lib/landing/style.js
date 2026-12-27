// Styles of the landing page, inlined in its HTML so the first screen needs one request only.
// Colors are the app's own tokens (app/globals.css). Fonts are IBM Plex Sans Arabic (text) and
// Baloo Bhaijaan 2 (titles), cut down to Arabic + French characters; both are SIL OFL licensed.
const AR = "U+060C,U+061B,U+061F,U+0621-063A,U+0640-0652,U+0670";
const LA = "U+0020-007E,U+00A0-00FF,U+0152-0153,U+2013-2026,U+202F";
const face = (family, file, weight) => [["arabic", AR], ["latin", LA]].map(([s, range]) =>
  `@font-face{font-family:"${family}";font-weight:${weight};font-display:swap;src:url(/landing/${file}-${weight}-${s}.woff2) format("woff2");unicode-range:${range}}`).join("");

export const CSS = `${face("Daftar Text", "text", 400)}${face("Daftar Text", "text", 700)}${face("Daftar Title", "title", 800)}
:root{color-scheme:light;--bg:#f4f6fb;--card:#fff;--ink:#121a2e;--mute:#4a5472;--line:#e1e6f0;--blue:#1f3a8a;--onblue:#e4eafc;--hi:#ffd43b;--soft:#e8eefc;--mint:#e3f5ec;--sun:#fff4c2;--rose:#fdecea;--wa:#25d366;--wa2:#1fc45c;--onwa:#04310f;--title:"Daftar Title","Daftar Text",system-ui,sans-serif}
*{box-sizing:border-box;margin:0}
html{scroll-behavior:smooth;-webkit-text-size-adjust:100%}
body{font:17px/1.7 "Daftar Text",system-ui,sans-serif;color:var(--ink);background:var(--card);overflow-x:clip;-webkit-font-smoothing:antialiased}
[lang=fr] body{line-height:1.6}
::selection{background:var(--hi);color:var(--ink)}
a{color:inherit}
:focus-visible{outline:3px solid var(--blue);outline-offset:3px;border-radius:8px}
.board :focus-visible,.top :focus-visible{outline-color:var(--hi)}
img,svg{display:block;flex:none}
img{width:100%;height:auto}
.w{max-width:1120px;margin-inline:auto;padding-inline:20px}
h1,h2,h3{font-family:var(--title);font-weight:800;text-wrap:balance}
h2{font-size:clamp(31px,4.6vw,48px);line-height:1.25;color:var(--blue)}
h3{font-size:25px;line-height:1.3;color:var(--blue)}
[lang=fr] h2{line-height:1.12;letter-spacing:-.01em}
[lang=fr] h3{line-height:1.18}
p{text-wrap:pretty}
.skip{position:absolute;inset-inline-start:12px;top:-60px;background:var(--hi);color:var(--ink);padding:10px 16px;border-radius:10px;z-index:20}
.skip:focus{top:12px}

.top{background:var(--blue);color:#fff}
.top .w{display:flex;align-items:center;gap:4px;min-height:68px}
.brand{display:flex;align-items:center;gap:10px;margin-inline-end:auto;font:800 24px/1.5 var(--title);text-decoration:none;min-height:44px}
.top nav{display:flex;gap:2px}
.top nav a{display:flex;align-items:center;gap:6px;min-height:44px;padding-inline:10px;font-size:15px;text-decoration:none;border-radius:10px}
.top nav a:hover{background:rgba(255,255,255,.12)}
.top nav{margin-inline-end:-10px}

.wa{display:inline-flex;align-items:center;justify-content:center;gap:10px;min-height:56px;padding:8px 28px;border-radius:999px;background:var(--wa);color:var(--onwa);font-weight:700;font-size:18px;text-decoration:none;transition:background-color .2s,transform .2s cubic-bezier(.16,1,.3,1)}
.wa:hover{background:var(--wa2)}
.wa:active{transform:scale(.98)}

.board{background:var(--blue);color:#fff;border-bottom:14px solid var(--hi);position:relative;overflow:hidden}
.board h2{color:#fff}
.hero{text-align:center;padding-top:14px}
h1{font-size:clamp(36px,12.4vw,50px);line-height:1.22}
[lang=fr] h1{font-size:clamp(28px,9.4vw,40px);line-height:1.12;letter-spacing:-.015em}
h1 span{display:block}
h1 .k{color:var(--hi);position:relative;width:max-content;max-width:100%;margin-inline:auto}
.lead{color:var(--onblue);max-width:46ch;margin:16px auto 22px}
.hero .wa{width:100%;max-width:420px}
.sub{color:var(--onblue);font-size:15px;margin-top:12px}
.phones{position:relative;margin:26px auto 0;width:min(290px,100%);height:404px}
.phone{background:var(--ink);border-radius:36px 36px 0 0;padding:8px 8px 0;height:100%;overflow:hidden}
.phone img{border-radius:28px 28px 0 0}
.side{display:none}
.chalk{position:absolute;fill:none;stroke:#fff;stroke-width:1.9;stroke-linecap:round;stroke-linejoin:round;opacity:.72}
.c1{width:34px;top:4px;inset-inline-start:-37px;rotate:-8deg}
.c2{width:34px;top:150px;inset-inline-end:-37px;rotate:10deg}
.c3{width:32px;top:300px;inset-inline-start:-36px;rotate:6deg}
.c4{display:none}

.prob{padding-block:64px}
.pains{list-style:none;padding:0;margin-top:24px;display:grid;gap:12px}
.pains li{border-radius:22px;padding:20px;display:grid;grid-template-columns:44px 1fr;gap:2px 14px;background:var(--sun)}
.pains li:nth-child(2){background:var(--rose)}
.pains li:nth-child(3){background:var(--soft)}
.pains svg{grid-row:span 2;color:var(--blue);margin-top:2px}
.pains b{font-size:20px;line-height:1.5}
.pains p{color:#36405c}

.feats{background:var(--bg);padding-block:64px}
.grid{display:grid;gap:16px;margin-top:26px}
.f{border-radius:28px;padding:26px 22px 0;overflow:hidden;display:flex;flex-direction:column;background:var(--card)}
.f h3{display:flex;gap:12px;align-items:flex-start}
.f h3 svg{color:var(--blue);margin-top:1px}
.f>div>p{margin-top:8px;max-width:48ch;color:#36405c}
.crop{margin:auto auto 0;width:100%;max-width:350px;border-radius:18px 18px 0 0;overflow:hidden;background:var(--card)}
.f>div:first-child{padding-bottom:22px}
.crop img{object-fit:cover;object-position:top}
.f-reminder{background:var(--mint)}
.f-reminder .crop{background:#fff;padding-top:12px}
.f-payments{background:var(--rose)}
.f-attendance{background:var(--soft)}
.f-attendance .crop{position:relative;overflow:visible;background:none}
.f-attendance .crop>img:first-child{border-radius:18px 18px 0 0;background:var(--card)}
.qr{position:absolute;width:54%;bottom:12px;inset-inline-end:-8px;border-radius:12px;rotate:-4deg;box-shadow:0 10px 24px rgba(18,26,46,.22)}
.f-teachers{background:var(--sun)}
.f-parent{background:var(--blue);color:#fff}
.f-parent h3,.f-parent h3 svg{color:#fff}
.f-parent>div>p{color:var(--onblue)}
.f-parent .crop{background:var(--bg)}
.f-profit{background:var(--mint)}
.short img{height:280px}
.note{font-size:15px;color:var(--mute);margin-top:18px}
.more{margin-top:36px}
.more ul{list-style:none;padding:0;margin-top:10px;display:grid}
.more li{display:flex;gap:14px;align-items:center;padding-block:13px;border-bottom:1px solid #cfd8eb}
.more li:last-child{border-bottom:0}
.more svg{color:var(--blue)}

.steps{padding-block:60px 66px;border-top:0}
.steps ol{list-style:none;padding:0;margin-top:26px;display:grid;gap:26px;counter-reset:s}
.steps li{counter-increment:s;display:grid;grid-template-columns:62px 1fr;gap:0 14px;align-items:start}
.steps li::before{content:counter(s);grid-row:span 2;font:800 54px/1 var(--title);color:var(--hi);text-align:center}
.steps h3{color:#fff;text-wrap:wrap}
.steps p{color:var(--onblue);margin-top:4px}

.faq{padding-block:64px}
.faq .w{max-width:820px}
.qs{margin-top:20px}
details{border-bottom:1px solid #cfd8eb}
summary{cursor:pointer;list-style:none;display:flex;align-items:center;gap:14px;min-height:62px;padding-block:14px;font-weight:700;font-size:18px;line-height:1.5}
summary::-webkit-details-marker{display:none}
summary span{flex:1}
summary svg{color:var(--blue);transition:rotate .25s cubic-bezier(.16,1,.3,1)}
summary:hover{color:var(--blue)}
details[open] summary svg{rotate:45deg}
details p{padding-bottom:20px;max-width:62ch;color:#36405c}
.todo{background:var(--hi);color:var(--ink);font-weight:700;padding:3px 10px;border-radius:6px;direction:ltr;unicode-bidi:isolate}

.final{text-align:center;border-bottom:0;border-top:14px solid var(--hi);padding-block:60px 40px}
.final p{color:var(--onblue);max-width:44ch;margin:12px auto 26px}
.final .wa{width:100%;max-width:420px}
.tel{display:block;width:max-content;margin:14px auto 0;padding:9px 12px;font-size:18px;font-weight:700;direction:ltr;text-underline-offset:5px;text-decoration-thickness:1px}
.foot{display:flex;flex-wrap:wrap;justify-content:center;align-items:center;gap:6px 18px;margin-top:44px;font-size:15px;color:var(--onblue)}
.foot a{min-height:44px;display:inline-flex;align-items:center;text-underline-offset:4px}

.stick{position:fixed;inset-inline:0;bottom:0;z-index:10;padding:10px 16px calc(10px + env(safe-area-inset-bottom));background:#fff;box-shadow:0 -6px 20px rgba(18,26,46,.12);transition:transform .3s cubic-bezier(.16,1,.3,1),visibility .3s}
.stick .wa{width:100%;min-height:52px}
.stick.off{transform:translateY(110%);visibility:hidden}
@media(max-width:899px){.final{padding-bottom:104px}}

@media(max-width:350px){.c1,.c2,.c3{display:none}}
@media(min-width:640px){.pains{grid-template-columns:repeat(3,1fr)}.pains li{display:block;padding:24px}.pains svg{margin-bottom:12px}.more ul{grid-template-columns:1fr 1fr;column-gap:40px}.more li:nth-last-child(2){border-bottom:0}}
@media(min-width:900px){
  body{font-size:18px}
  .top .w{min-height:80px}
  .top nav a{font-size:16px;padding-inline:14px}
  .hero{padding-top:10px}
  h1{font-size:76px;line-height:1.2}
  [lang=fr] h1{font-size:64px}
  h1 span{display:inline-block}
  h1 .k{width:auto}
  .lead{font-size:20px;margin-block:14px 24px}
  .hero .wa,.final .wa{width:auto}
  .phones{width:300px;height:372px;margin-top:30px}
  .phones .phone{position:relative;z-index:1}
  .phones .side{display:block;position:absolute;z-index:0;width:264px;height:300px;bottom:0}
  .s1{inset-inline-end:276px}.s2{inset-inline-start:276px}
  .chalk{stroke-width:1.5}
  .c1{width:74px;top:-60px;inset-inline-start:-350px}
  .c2{width:78px;top:-90px;inset-inline-end:-340px}
  .c3{width:64px;top:120px;inset-inline-start:-390px}
  .c4{display:block;width:70px;top:110px;inset-inline-end:-390px;rotate:-6deg}
  .prob,.feats,.faq{padding-block:96px}
  .pains{gap:18px;margin-top:34px}
  .grid{grid-template-columns:repeat(12,1fr);gap:20px;margin-top:38px}
  .f{padding:34px 34px 0;grid-column:span 4}
  .f h3{font-size:27px}
  .f-reminder,.f-parent{grid-column:span 7;display:grid;grid-template-columns:1fr 1.05fr;gap:28px;align-items:end}
  .f-reminder>div:first-child,.f-parent>div:first-child{align-self:start}
  .f-payments,.f-profit{grid-column:span 5}
  .f-attendance,.f-teachers{grid-column:span 6}
  .f-reminder h3,.f-parent h3{font-size:34px;flex-direction:column}
  .steps{padding-block:84px 90px}
  .steps ol{grid-template-columns:repeat(3,1fr);gap:40px;margin-top:40px}
  .steps li{display:block}
  .steps li::before{display:block;text-align:start;font-size:76px;margin-bottom:10px}
  .final{padding-block:90px 34px}
  .final h2{font-size:56px}
  .foot{margin-top:70px}
  .stick{display:none}
}
@media(prefers-reduced-motion:no-preference){
  .hero .chalk{stroke-dasharray:1;animation:draw 1.1s cubic-bezier(.16,1,.3,1) both}
  .hero .c2{animation-delay:.15s}.hero .c3{animation-delay:.3s}.hero .c4{animation-delay:.45s}
}
@media(prefers-reduced-motion:reduce){html{scroll-behavior:auto}*{transition:none!important}}
@keyframes draw{from{stroke-dashoffset:1}to{stroke-dashoffset:0}}`;
