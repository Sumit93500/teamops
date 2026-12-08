// Ported from assets/js/data/csv.js: RFC 4180 UTF-8 CSV parser & injector-safe writer.
export const CSV_LIMITS = Object.freeze({ rows: 1000 });

const utf8Fatal = new TextDecoder("utf-8", { fatal: true });

export function decodeText(bytes) {
  const b = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes);
  if ((b[0] === 0xff && b[1] === 0xfe) || (b[0] === 0xfe && b[1] === 0xff)) {
    return { ok: false, error: 'This file is saved as UTF-16 text. Save it as "CSV UTF-8" and upload it again.' };
  }
  if (b[0] === 0x00 && b[1] === 0x00 && b[2] === 0xfe && b[3] === 0xff) {
    return { ok: false, error: 'This file is saved as UTF-32 text. Save it as "CSV UTF-8" and upload it again.' };
  }
  const body = b[0] === 0xef && b[1] === 0xbb && b[2] === 0xbf ? b.subarray(3) : b;
  if (body.includes(0)) {
    return { ok: false, error: 'This doesn\'t look like a text file. Upload a CSV saved as "CSV UTF-8", or an Excel (.xlsx) file.' };
  }
  try {
    return { ok: true, text: utf8Fatal.decode(body) };
  } catch {
    return {
      ok: false,
      error: 'This file isn\'t UTF-8 text (it may be saved in another encoding, like Windows-1252). Save it as "CSV UTF-8" and upload it again.',
    };
  }
}

const tooMany = (max) => ({
  ok: false,
  error: `The file has more than ${max.toLocaleString("en-IN")} rows. Import at most ${max.toLocaleString("en-IN")} at a time: split it into smaller files.`,
  code: "too-many-rows",
});

export function parseCsv(text, { rows: maxRows = CSV_LIMITS.rows } = {}) {
  const s = String(text);
  const records = [];
  let cells = [];
  let cell = "";
  let quoted = false;
  let started = false;
  let at = 0;
  let line = 1;
  let openedOn = 0;
  let record = 0;

  const endCell = () => {
    cells.push(cell);
    cell = "";
    started = false;
  };
  const endRecord = () => {
    endCell();
    record += 1;
    if (cells.some((c) => c !== "")) records.push({ row: record, cells });
    cells = [];
  };

  while (at < s.length) {
    const ch = s[at];
    if (quoted) {
      if (ch === '"') {
        if (s[at + 1] === '"') {
          cell += '"';
          at += 2;
          continue;
        }
        quoted = false;
        at += 1;
        continue;
      }
      if (ch === "\n") line += 1;
      cell += ch;
      at += 1;
      continue;
    }
    if (ch === '"' && !started && cell === "") {
      quoted = true;
      started = true;
      openedOn = line;
      at += 1;
      continue;
    }
    if (ch === ",") {
      endCell();
      at += 1;
      continue;
    }
    if (ch === "\r" || ch === "\n") {
      endRecord();
      at += ch === "\r" && s[at + 1] === "\n" ? 2 : 1;
      line += 1;
      if (records.length > maxRows + 1) return tooMany(maxRows);
      continue;
    }
    cell += ch;
    started = true;
    at += 1;
  }

  if (quoted) {
    return { ok: false, error: `The file ends inside a quoted value that opens on line ${openedOn}: a closing quote (") is missing.` };
  }
  if (cell !== "" || cells.length) endRecord();
  if (records.length > maxRows + 1) return tooMany(maxRows);
  return { ok: true, records };
}

export const protectCell = (value) => {
  const s = value == null ? "" : String(value);
  return /^[=+\-@\t\r]/.test(s) ? `'${s}` : s;
};

const quote = (s) => (/[",\r\n]/.test(s) || /^\s|\s$/.test(s) ? `"${s.replace(/"/g, '""')}"` : s);

export function toCsv(rows, { bom = true } = {}) {
  const body = rows.map((r) => r.map((c) => quote(protectCell(c))).join(",")).join("\r\n") + "\r\n";
  return (bom ? "\uFEFF" : "") + body;
}