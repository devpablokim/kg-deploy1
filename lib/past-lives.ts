import { readFileSync } from "node:fs";
import path from "node:path";
import * as XLSX from "xlsx";

export interface PastLifeEntry {
  번호: number;
  구분: string;
  "직업 또는 존재": string;
  시대: string;
  사인: string;
  업적: string;
  "사람들의 기억": string;
}

let cache: PastLifeEntry[] | null = null;

/** 탑재된 data/past-lives.xlsx(150건)를 읽어 메모리에 캐시한다. */
export function loadPastLives(): PastLifeEntry[] {
  if (cache) return cache;
  const filePath = path.join(process.cwd(), "data", "past-lives.xlsx");
  const workbook = XLSX.read(readFileSync(filePath), { type: "buffer" });
  const sheet = workbook.Sheets[workbook.SheetNames[0]];
  const rows = XLSX.utils.sheet_to_json<PastLifeEntry>(sheet);
  if (!rows.length) {
    throw new Error("past-lives.xlsx에서 데이터를 읽지 못했습니다.");
  }
  cache = rows;
  return rows;
}

/** FNV-1a 해시 — 같은 이름은 언제나 같은 전생을 갖는다. */
function hashName(name: string): number {
  const normalized = name.normalize("NFC").replace(/\s+/g, "").toLowerCase();
  let hash = 0x811c9dc5;
  for (const ch of normalized) {
    hash ^= ch.codePointAt(0)!;
    hash = Math.imul(hash, 0x01000193) >>> 0;
  }
  return hash;
}

export function pickPastLife(name: string): PastLifeEntry {
  const entries = loadPastLives();
  return entries[hashName(name) % entries.length];
}
