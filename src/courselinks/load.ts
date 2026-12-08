/** Loading the link index files: strict about shape, duplicates and the header. */
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { parse } from "yaml";
import { dataDir } from "../courses/data-dir.js";
import type { LinkFile, LinkRow } from "./types.js";

const HEADER_KEYS = ["providerId", "name", "rule", "source", "generatedAt", "courses"];
const SOURCE_KEYS = ["name", "edition", "readOn"];
const ROW_KEYS = ["cricos", "code", "name", "path", "via"];
const VIA = ["guide", "page", "name"];
const CRICOS = /^\d{6}[0-9A-Z]$/;

const isObj = (v: unknown): v is Record<string, unknown> =>
  typeof v === "object" && v !== null && !Array.isArray(v);

/** Parse and validate one file's text. Throws with every problem found. */
export function parseLinkFile(text: string, label: string): LinkFile {
  const raw = parse(text) as unknown;
  const errors: string[] = [];
  if (!isObj(raw)) throw new Error(`${label}: not a mapping`);
  for (const k of Object.keys(raw)) if (!HEADER_KEYS.includes(k)) errors.push(`unknown header field "${k}"`);
  const str = (o: Record<string, unknown>, k: string, where: string) => {
    const v = o[k];
    if (v === undefined || v === null || String(v).trim() === "") errors.push(`${where}: missing "${k}"`);
    return String(v ?? "");
  };
  const providerId = str(raw, "providerId", "header");
  const name = str(raw, "name", "header");
  const rule = str(raw, "rule", "header");
  const generatedAt = str(raw, "generatedAt", "header");
  const src = raw.source;
  const source = { name: "", edition: "", readOn: "" };
  if (!isObj(src)) errors.push('header: missing "source"');
  else {
    for (const k of Object.keys(src)) if (!SOURCE_KEYS.includes(k)) errors.push(`unknown source field "${k}"`);
    source.name = str(src, "name", "source");
    source.edition = str(src, "edition", "source");
    source.readOn = str(src, "readOn", "source");
  }
  const rows: LinkRow[] = [];
  if (!Array.isArray(raw.courses)) errors.push('header: "courses" is not a list');
  else {
    const seenCricos = new Set<string>();
    const seenCode = new Set<string>();
    raw.courses.forEach((r: unknown, i: number) => {
      if (!isObj(r)) return void errors.push(`row ${i + 1}: not a mapping`);
      for (const k of Object.keys(r)) if (!ROW_KEYS.includes(k)) errors.push(`row ${i + 1}: unknown field "${k}"`);
      const via = r.via === undefined ? undefined : String(r.via);
      if (via !== undefined && !VIA.includes(via)) errors.push(`row ${i + 1}: via must be one of ${VIA.join(", ")}`);
      const needCode = via !== "name";
      const code = needCode ? str(r, "code", `row ${i + 1}`) : r.code === undefined ? undefined : String(r.code);
      const row: LinkRow = {
        cricos: str(r, "cricos", `row ${i + 1}`),
        ...(code ? { code } : {}),
        name: str(r, "name", `row ${i + 1}`),
        ...(r.path !== undefined ? { path: String(r.path) } : {}),
        ...(via ? { via: via as LinkRow["via"] } : {}),
      };
      if (row.cricos && !CRICOS.test(row.cricos)) errors.push(`row ${i + 1}: "${row.cricos}" is not a CRICOS course code`);
      if (row.path !== undefined && !/^[a-z0-9-]+(\/[a-z0-9-]+){0,2}$/.test(row.path)) errors.push(`row ${i + 1}: path "${row.path}" is not a slug or level/slug`);
      if (seenCricos.has(row.cricos)) errors.push(`duplicate CRICOS code ${row.cricos}`);
      if (row.code && rule !== "unimelb" && rule !== "uq" && rule !== "rmit" && seenCode.has(row.code)) errors.push(`duplicate course code ${row.code}`);
      seenCricos.add(row.cricos);
      if (row.code) seenCode.add(row.code);
      rows.push(row);
    });
  }
  if (errors.length) throw new Error(`${label}: ${errors.join("; ")}`);
  return { providerId, name, rule, source, generatedAt, courses: rows };
}

export class LinkIndex {
  private byProvider = new Map<string, { file: LinkFile; rows: Map<string, LinkRow> }>();

  constructor(files: LinkFile[] = []) {
    for (const f of files) {
      this.byProvider.set(f.providerId, { file: f, rows: new Map(f.courses.map((r) => [r.cricos, r])) });
    }
  }

  has(providerId: string): boolean {
    return this.byProvider.has(providerId);
  }

  file(providerId: string): LinkFile | undefined {
    return this.byProvider.get(providerId)?.file;
  }

  find(providerId: string, cricosCode: string): { file: LinkFile; row: LinkRow } | undefined {
    const p = this.byProvider.get(providerId);
    const row = p?.rows.get(cricosCode);
    return p && row ? { file: p.file, row } : undefined;
  }

  get providers(): string[] {
    return [...this.byProvider.keys()];
  }
}

export function readLinkFiles(dir = dataDir()): LinkFile[] {
  const root = join(dir, "course-links");
  if (!existsSync(root)) return [];
  return readdirSync(root)
    .filter((f) => f.endsWith(".yaml"))
    .sort()
    .map((f) => parseLinkFile(readFileSync(join(root, f), "utf8"), `data/course-links/${f}`));
}

let cached: LinkIndex | undefined;
/** The index for this process, read once. */
export function getLinkIndex(): LinkIndex {
  cached ??= new LinkIndex(readLinkFiles());
  return cached;
}

/** For tests. */
export function setLinkIndex(i: LinkIndex | undefined): void {
  cached = i;
}
