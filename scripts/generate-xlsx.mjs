// data/past-lives.xlsx 생성 스크립트
// 실행: node scripts/generate-xlsx.mjs
import * as XLSX from "xlsx";
import { mkdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";
import { PAST_LIVES } from "./past-lives-data.mjs";

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const outDir = path.join(root, "data");
mkdirSync(outDir, { recursive: true });

const rows = PAST_LIVES.map((entry, i) => ({
  번호: i + 1,
  구분: entry.구분,
  "직업 또는 존재": entry.존재,
  시대: entry.시대,
  사인: entry.사인,
  업적: entry.업적,
  "사람들의 기억": entry.기억,
}));

const worksheet = XLSX.utils.json_to_sheet(rows);
worksheet["!cols"] = [
  { wch: 6 },
  { wch: 8 },
  { wch: 30 },
  { wch: 34 },
  { wch: 34 },
  { wch: 50 },
  { wch: 50 },
];

const workbook = XLSX.utils.book_new();
XLSX.utils.book_append_sheet(workbook, worksheet, "전생목록");

const outPath = path.join(outDir, "past-lives.xlsx");
XLSX.writeFile(workbook, outPath);
console.log(`✅ ${rows.length}건 저장 완료 → ${outPath}`);
