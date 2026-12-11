// Reads a student list from an Excel file (.xlsx), a CSV file or text pasted from a spreadsheet.
// No dependency: .xlsx is a zip of XML files, unzipped with the browser's DecompressionStream.

const unxml = (s) => s
  .replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&apos;/g, "'")
  .replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16)))
  .replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(Number(d)))
  .replace(/&amp;/g, "&");

async function inflateRaw(bytes) {
  const stream = new Blob([bytes]).stream().pipeThrough(new DecompressionStream("deflate-raw"));
  return new Uint8Array(await new Response(stream).arrayBuffer());
}

// Map of file name -> async () => text, read from the zip's central directory.
function unzip(buf) {
  const dv = new DataView(buf);
  let eocd = -1;
  for (let i = buf.byteLength - 22; i >= Math.max(0, buf.byteLength - 66000); i--) {
    if (dv.getUint32(i, true) === 0x06054b50) { eocd = i; break; }
  }
  if (eocd < 0) throw new Error("not a zip");
  const count = dv.getUint16(eocd + 10, true);
  let p = dv.getUint32(eocd + 16, true);
  const dec = new TextDecoder();
  const files = {};
  for (let n = 0; n < count; n++) {
    if (dv.getUint32(p, true) !== 0x02014b50) break;
    const method = dv.getUint16(p + 10, true);
    const csize = dv.getUint32(p + 20, true);
    const nlen = dv.getUint16(p + 28, true), xlen = dv.getUint16(p + 30, true), clen = dv.getUint16(p + 32, true);
    const local = dv.getUint32(p + 42, true);
    const name = dec.decode(new Uint8Array(buf, p + 46, nlen));
    const start = local + 30 + dv.getUint16(local + 26, true) + dv.getUint16(local + 28, true);
    const data = new Uint8Array(buf, start, csize);
    files[name] = async () => dec.decode(method === 8 ? await inflateRaw(data) : data);
    p += 46 + nlen + xlen + clen;
  }
  return files;
}

const colIndex = (ref) => {
  const letters = (ref.match(/^[A-Z]+/) || ["A"])[0];
  return [...letters].reduce((a, c) => a * 26 + c.charCodeAt(0) - 64, 0) - 1;
};

async function readXlsx(buf) {
  const files = unzip(buf);
  let sheetPath = "xl/worksheets/sheet1.xml";
  if (files["xl/workbook.xml"] && files["xl/_rels/workbook.xml.rels"]) {
    const wb = await files["xl/workbook.xml"]();
    const rid = (wb.match(/<sheet\b[^>]*\br:id="([^"]+)"/) || [])[1];
    const rels = await files["xl/_rels/workbook.xml.rels"]();
    const rel = rid && [...rels.matchAll(/<Relationship\b[^>]*>/g)].map((m) => m[0]).find((r) => r.includes(`Id="${rid}"`));
    const target = rel && (rel.match(/Target="([^"]+)"/) || [])[1];
    if (target) sheetPath = target.startsWith("/") ? target.slice(1) : `xl/${target.replace(/^\.\//, "")}`;
  }
  if (!files[sheetPath]) throw new Error("no sheet");
  const shared = [];
  if (files["xl/sharedStrings.xml"]) {
    const ss = await files["xl/sharedStrings.xml"]();
    for (const si of ss.matchAll(/<si\b[^>]*>([\s\S]*?)<\/si>/g)) {
      shared.push(unxml([...si[1].matchAll(/<t\b[^>]*>([\s\S]*?)<\/t>/g)].map((t) => t[1]).join("")));
    }
  }
  const xml = await files[sheetPath]();
  const rows = [];
  for (const row of xml.matchAll(/<row\b[^>]*?(?:\/>|>([\s\S]*?)<\/row>)/g)) {
    const cells = [];
    let next = 0;
    for (const c of (row[1] || "").matchAll(/<c\b([^>]*?)(?:\/>|>([\s\S]*?)<\/c>)/g)) {
      const attrs = c[1], inner = c[2] || "";
      const ref = (attrs.match(/\br="([A-Z]+\d+)"/) || [])[1];
      const idx = ref ? colIndex(ref) : next;
      next = idx + 1;
      const type = (attrs.match(/\bt="([^"]+)"/) || [])[1];
      const v = (inner.match(/<v>([\s\S]*?)<\/v>/) || [])[1];
      let val = "";
      if (type === "s") val = shared[Number(v)] ?? "";
      else if (type === "inlineStr") val = unxml([...inner.matchAll(/<t\b[^>]*>([\s\S]*?)<\/t>/g)].map((t) => t[1]).join(""));
      else if (v !== undefined) val = unxml(v);
      cells[idx] = val;
    }
    rows.push(Array.from(cells, (x) => (x ?? "").toString().trim()));
  }
  return rows;
}

// CSV or text copied from Excel/Google Sheets (tab separated). Handles quotes and ; or , separators.
export function parseDelimited(text) {
  text = text.replace(/^﻿/, "");
  const first = text.split(/\r?\n/).find((l) => l.trim()) || "";
  const sep = ["\t", ";", ","].map((s) => [s, first.split(s).length]).sort((a, b) => b[1] - a[1])[0][0];
  const rows = [];
  let row = [], cell = "", q = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (q) {
      if (ch === '"' && text[i + 1] === '"') { cell += '"'; i++; }
      else if (ch === '"') q = false;
      else cell += ch;
    } else if (ch === '"' && cell === "") q = true;
    else if (ch === sep) { row.push(cell.trim()); cell = ""; }
    else if (ch === "\n" || ch === "\r") {
      if (ch === "\r" && text[i + 1] === "\n") i++;
      row.push(cell.trim()); rows.push(row); row = []; cell = "";
    } else cell += ch;
  }
  if (cell !== "" || row.length) { row.push(cell.trim()); rows.push(row); }
  return rows;
}

export async function readSheetFile(file) {
  const buf = await file.arrayBuffer();
  const head = new Uint8Array(buf, 0, Math.min(4, buf.byteLength));
  const rows = head[0] === 0x50 && head[1] === 0x4b ? await readXlsx(buf) : parseDelimited(new TextDecoder().decode(buf));
  return rows.filter((r) => r.some((c) => c));
}

// Guess which column holds what from the header row. Returns { header: bool, cols: {name, first, phone, level, group} }.
const GUESS = {
  first: /pr[ée]nom|first|الاسم الأول|^الاسم$/i,
  name: /^nom|nom\b|name|[ée]l[èe]ve|student|اللقب|اسم|التلميذ|الطالب/i,
  phone: /t[ée]l|phone|mobile|portable|whats|هاتف|الهاتف|رقم|جوال/i,
  level: /niveau|level|classe|ann[ée]e|المستوى|القسم|السنة|الطور/i,
  group: /groupe|group|mati[èe]re|subject|cours|الفوج|المادة|فوج|مادة/i,
};
export function guessColumns(rows) {
  const top = rows[0] || [];
  const cols = { name: -1, first: -1, phone: -1, level: -1, group: -1 };
  top.forEach((h, i) => {
    for (const k of ["first", "phone", "level", "group", "name"]) {
      if (cols[k] < 0 && GUESS[k].test(h) && !Object.values(cols).includes(i)) { cols[k] = i; break; }
    }
  });
  const header = Object.values(cols).some((x) => x >= 0);
  if (!header) {
    // No header: the column with mostly digits is the phone, the first text column is the name.
    const width = Math.max(...rows.slice(0, 20).map((r) => r.length), 0);
    for (let i = 0; i < width; i++) {
      const vals = rows.slice(0, 20).map((r) => r[i] || "").filter(Boolean);
      const digits = vals.filter((v) => /^[\d\s+().-]{8,}$/.test(v)).length;
      if (cols.phone < 0 && vals.length && digits / vals.length > 0.6) cols.phone = i;
      else if (cols.name < 0 && vals.length) cols.name = i;
    }
  }
  if (cols.name < 0 && cols.first >= 0) { cols.name = cols.first; cols.first = -1; }
  return { header, cols };
}

// Excel drops the leading 0 of phone numbers stored as numbers: 550123456 -> 0550123456.
export function cleanPhone(v) {
  let d = String(v || "").replace(/\.0+$/, "").replace(/[^\d+]/g, "");
  if (!d) return "";
  if (/^[567]\d{8}$/.test(d)) d = "0" + d;
  return d;
}

export function guessLevel(v, fallback) {
  const s = String(v || "").toLowerCase();
  if (!s) return fallback;
  if (/prim|ابتدا|\bap\b|^\d\s*ap/.test(s)) return 0;
  if (/moy|cem|متوس|\bam\b|^\d\s*am|bem/.test(s)) return 1;
  if (/lyc|sec|ثانو|\bas\b|^\d\s*as|bac|باك/.test(s)) return 2;
  return fallback;
}
