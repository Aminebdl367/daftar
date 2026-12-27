// The public landing page as one prerendered HTML document: no React, no Supabase, almost no script,
// so it opens fast on slow mobile connections. Served by app/route.js (Arabic) and app/fr/route.js (French).
import { SITE_URL } from "@/lib/site";
import { COPY, WHATSAPP, PHONE_LABEL } from "./copy";
import { CSS } from "./style";
import { SIZES } from "./sizes";

const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

// Same drawings as components/Icon.js, as plain strings.
const ICONS = {
  chat: '<path d="M4 20l1.3-3.9A8 8 0 1 1 8.8 19z"/><path d="M9 10.5h6M9 13.5h3.5"/>',
  globe: '<circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17M12 3.5c2.3 2.4 3.5 5.2 3.5 8.5s-1.2 6.1-3.5 8.5c-2.3-2.4-3.5-5.2-3.5-8.5s1.2-6.1 3.5-8.5z"/>',
  book: '<path d="M12 6.5C10 5 7.5 4.5 4 4.5V19c3.5 0 6 .5 8 2 2-1.5 4.5-2 8-2V4.5c-3.5 0-6 .5-8 2z"/><path d="M12 6.5V21"/>',
  cash: '<rect x="2.5" y="6" width="19" height="12" rx="2"/><circle cx="12" cy="12" r="2.6"/><path d="M6 9.5v.01M18 14.5v.01"/>',
  clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
  payments: '<path d="M19 8V6.5A1.5 1.5 0 0 0 17.5 5h-12A2.5 2.5 0 0 0 3 7.5v10A2.5 2.5 0 0 0 5.5 20h12a1.5 1.5 0 0 0 1.5-1.5V16"/><path d="M21 10h-4.5a2 2 0 0 0 0 4H21z"/>',
  attendance: '<rect x="4.5" y="4" width="15" height="17" rx="2"/><rect x="9" y="2.5" width="6" height="3.5" rx="1"/><path d="m8.5 13.5 2.5 2.5 4.5-5"/>',
  teachers: '<path d="M2 9.5 12 4.5l10 5-10 5z"/><path d="M6 11.5v4.5c0 1.5 2.7 3 6 3s6-1.5 6-3v-4.5"/><path d="M22 9.5V15"/>',
  mobile: '<rect x="6.5" y="2.5" width="11" height="19" rx="2"/><path d="M11 18h2"/>',
  expenses: '<path d="M5 3.5h14v17l-2.5-1.5-2.5 1.5-2-1.5-2 1.5-2.5-1.5L5 20.5z"/><path d="M9 9.5h6M12 6.5v6M9.5 15.5h5"/>',
  upload: '<path d="M12 15V4M7.5 8.5 12 4l4.5 4.5"/><path d="M4 15v3.5A1.5 1.5 0 0 0 5.5 20h13a1.5 1.5 0 0 0 1.5-1.5V15"/>',
  groups: '<path d="M12 3.5 2.5 8.5 12 13.5l9.5-5z"/><path d="m2.5 12.5 9.5 5 9.5-5"/><path d="m2.5 16.5 9.5 5 9.5-5"/>',
  staff: '<rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="9" cy="10.5" r="2.2"/><path d="M5.8 16c.6-1.5 1.8-2.4 3.2-2.4s2.6.9 3.2 2.4M15 10h3.5M15 13.5h2.5"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
};
const icon = (n, size = 24) => `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[n]}</svg>`;

// Chalk drawings on the board: maths, physics, science, geometry. pathLength lets them draw themselves in.
const chalk = (cls, body) => `<svg class="chalk ${cls}" viewBox="0 0 24 24" aria-hidden="true">${body.replace(/<(path|ellipse|circle)/g, '<$1 pathLength="1"')}</svg>`;
const CHALK =
  chalk("c1", '<path d="M18 7V4.5H6l6.5 7.5L6 19.5h12V17"/>') +
  chalk("c2", '<ellipse cx="12" cy="12" rx="9" ry="3.6"/><ellipse cx="12" cy="12" rx="9" ry="3.6" transform="rotate(60 12 12)"/><ellipse cx="12" cy="12" rx="9" ry="3.6" transform="rotate(120 12 12)"/>') +
  chalk("c3", '<path d="M9 3h6"/><path d="M10 3v6l-5.2 9.3A1.8 1.8 0 0 0 6.4 21h11.2a1.8 1.8 0 0 0 1.6-2.7L14 9V3"/><path d="M7.5 15h9"/>') +
  chalk("c4", '<path d="M4 20V5l15 15z"/><path d="M8 16v-3l3 3z"/>');

const MARK = '<svg width="40" height="40" viewBox="0 0 512 512" aria-hidden="true"><rect width="512" height="512" rx="112" fill="#fff" fill-opacity=".16"/><rect x="132" y="104" width="248" height="304" rx="28" fill="#fff"/><rect x="132" y="104" width="44" height="304" rx="14" fill="#ffd43b"/><path d="M214 186h122M214 242h122M214 298h80" stroke="#1f3a8a" stroke-width="22" stroke-linecap="round"/></svg>';

// Runs before the first paint on "/" only. Three kinds of visitors must not stop on this page:
// people signed in on this device, people coming back from Supabase's confirmation e-mail
// (the sign-in details are in the address), and the app installed on a home screen.
const GATE = `try{var l=location,s=0;for(var i=0;i<localStorage.length;i++)if(/^sb-.+-auth-token$/.test(localStorage.key(i)))s=1;var m=/access_token=|error_description=|error_code=/.test(l.hash)||/[?&](code|error_code)=/.test(l.search);if(m||s||matchMedia("(display-mode: standalone)").matches||navigator.standalone){document.documentElement.style.visibility="hidden";l.replace((s&&!m?"/dashboard":"/login")+l.search+l.hash)}}catch(e){}`;

// The bottom WhatsApp bar steps aside while the large WhatsApp button is on screen (without script it always stays).
// The sign-in link carries the page's language to the app, unless one was already chosen on this device.
const script = (lang) => `(function(){var b=document.querySelector(".stick"),v=new Set;if("IntersectionObserver"in window){var o=new IntersectionObserver(function(es){es.forEach(function(e){e.isIntersecting?v.add(e.target):v.delete(e.target)});b.classList.toggle("off",v.size>0)});document.querySelectorAll("main .wa").forEach(function(a){o.observe(a)})}document.querySelectorAll('a[href="/login"]').forEach(function(a){a.addEventListener("click",function(){try{localStorage.getItem("daftar-lang")||localStorage.setItem("daftar-lang","${lang}")}catch(e){}})})})()`;

export function renderLanding(lang) {
  const t = COPY[lang];
  const other = lang === "ar" ? "fr" : "ar";
  const path = { ar: "/", fr: "/fr" };
  const waUrl = esc(`https://wa.me/${WHATSAPP}?text=${encodeURIComponent(t.wa)}`);
  const wa = `<a class="wa" href="${waUrl}" target="_blank" rel="noopener">${icon("chat", 25)}${t.cta}</a>`;
  const img = (name, { cls = "", eager = false, decorative = false } = {}) => {
    const [w, h] = SIZES[`${name}-${lang}`];
    return `<img${cls ? ` class="${cls}"` : ""} src="/landing/${name}-${lang}.webp" width="${w}" height="${h}" alt="${decorative ? "" : esc(t.alt[name])}" ${eager ? 'fetchpriority="high"' : 'loading="lazy" decoding="async"'}>`;
  };
  const feature = (k, short) => {
    const [ic, title, text] = t.features[k];
    return `<article class="f f-${k}"><div><h3>${icon(ic, 30)}<span>${title}</span></h3><p>${text}</p></div><div class="crop${short ? " short" : ""}">${img(k)}${k === "attendance" ? img("qrcard", { cls: "qr" }) : ""}</div></article>`;
  };
  const answer = (a) => a.replace("[TO CONFIRM]", '<span class="todo">[TO CONFIRM]</span>');
  const script1 = lang === "ar" ? "arabic" : "latin";

  return `<!DOCTYPE html>
<html lang="${lang}" dir="${t.dir}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
${lang === "ar" ? `<script>${GATE}</script>` : ""}
<title>${t.title}</title>
<meta name="description" content="${esc(t.description)}">
<link rel="canonical" href="${SITE_URL}${path[lang]}">
<link rel="alternate" hreflang="ar" href="${SITE_URL}/">
<link rel="alternate" hreflang="fr" href="${SITE_URL}/fr">
<link rel="alternate" hreflang="x-default" href="${SITE_URL}/">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Daftar">
<meta property="og:locale" content="${t.ogLocale}">
<meta property="og:title" content="${esc(t.title)}">
<meta property="og:description" content="${esc(t.description)}">
<meta property="og:url" content="${SITE_URL}${path[lang]}">
<meta property="og:image" content="${SITE_URL}/landing/share-${lang}.jpg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#1f3a8a">
<meta name="format-detection" content="telephone=no">
<link rel="icon" href="/icon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<link rel="preload" href="/landing/title-800-${script1}.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="/landing/text-400-${script1}.woff2" as="font" type="font/woff2" crossorigin>
<style>${CSS}</style>
</head>
<body>
<a class="skip" href="#main">${t.skip}</a>
<header class="top"><div class="w">
<a class="brand" href="${path[lang]}">${MARK}${t.name}</a>
<nav><a href="${path[other]}" lang="${other}" hreflang="${other}">${icon("globe", 19)}${t.switchTo}</a><a href="/login">${t.login}</a></nav>
</div></header>
<main id="main">
<section class="board hero"><div class="w">
<h1><span>${t.h1[0]}</span> <span class="k">${t.h1[1]}</span> <span>${t.h1[2]}</span></h1>
<p class="lead">${t.lead}</p>
${wa}
<p class="sub">${t.sub}</p>
<div class="phones">${CHALK}<div class="phone side s1">${img("attendancefull")}</div><div class="phone side s2">${img("paymentsfull")}</div><div class="phone">${img("home", { eager: true })}</div></div>
</div></section>
<section class="prob"><div class="w">
<h2>${t.problemTitle}</h2>
<ul class="pains">${t.problems.map(([ic, h, p]) => `<li>${icon(ic, 38)}<b>${h}</b><p>${p}</p></li>`).join("")}</ul>
</div></section>
<section class="feats"><div class="w">
<h2>${t.featuresTitle}</h2>
<div class="grid">${feature("reminder")}${feature("payments", true)}${feature("attendance")}${feature("teachers")}${feature("profit", true)}${feature("parent")}</div>
<p class="note">${t.demoNote}</p>
<div class="more"><h3>${t.moreTitle}</h3><ul>${t.more.map(([ic, s]) => `<li>${icon(ic, 26)}${s}</li>`).join("")}</ul></div>
</div></section>
<section class="board steps"><div class="w">
<h2>${t.stepsTitle}</h2>
<ol>${t.steps.map(([h, p]) => `<li><h3>${h}</h3><p>${p}</p></li>`).join("")}</ol>
</div></section>
<section class="faq"><div class="w">
<h2>${t.faqTitle}</h2>
<div class="qs">${t.faq.map(([q, a]) => `<details><summary><span>${q}</span>${icon("plus")}</summary><p>${answer(a)}</p></details>`).join("")}</div>
</div></section>
<section class="board final"><div class="w">
<h2>${t.finalTitle}</h2>
<p>${t.finalText}</p>
${wa}
<a class="tel" href="tel:+${WHATSAPP}">${PHONE_LABEL}</a>
<div class="foot"><span>${t.name} · ${t.footer}</span><a href="/login">${t.login}</a><a href="${path[other]}" lang="${other}" hreflang="${other}">${t.switchTo}</a></div>
</div></section>
</main>
<div class="stick">${wa}</div>
<script>${script(lang)}</script>
</body>
</html>`;
}

export const landingResponse = (lang) => new Response(renderLanding(lang), {
  headers: { "content-type": "text/html; charset=utf-8", "content-language": lang },
});
