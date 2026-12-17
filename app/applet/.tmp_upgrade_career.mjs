import fs from "node:fs";
import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: { headers: { "User-Agent": "aistudio-build" } },
});

const html = fs.readFileSync("public/assets/aistudio/Career__550___b95150b0.html", "utf8");
const trs = html.match(/<tr[\s\S]*?<\/tr>/g) || [];
const rowsByNum = new Map();
for (let i = 0; i < trs.length; i++) {
  const tds = trs[i].match(/<td[\s\S]*?<\/td>/g) || [];
  if (!tds.length) continue;
  const text = tds[0]
    .replace(/<[^>]+>/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&#39;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/\s+/g, " ")
    .trim();
  if (text) rowsByNum.set(i + 1, text);
}

const SELECTED = [
  // 24 SEO -> Bisnis & Pemasaran
  { row: 9, targetCat: "Bisnis & Pemasaran", cluster: "SEO" },
  { row: 11, targetCat: "Bisnis & Pemasaran", cluster: "SEO" },
  { row: 16, targetCat: "Bisnis & Pemasaran", cluster: "SEO" },
  { row: 18, targetCat: "Bisnis & Pemasaran", cluster: "SEO" },
  { row: 19, targetCat: "Bisnis & Pemasaran", cluster: "SEO" },
  { row: 20, targetCat: "Bisnis & Pemasaran", cluster: "SEO" },
  { row: 21, targetCat: "Bisnis & Pemasaran", cluster: "SEO" },
  { row: 22, targetCat: "Bisnis & Pemasaran", cluster: "SEO" },
  { row: 23, targetCat: "Bisnis & Pemasaran", cluster: "SEO" },
  { row: 24, targetCat: "Bisnis & Pemasaran", cluster: "SEO" },
  { row: 25, targetCat: "Bisnis & Pemasaran", cluster: "SEO" },
  { row: 27, targetCat: "Bisnis & Pemasaran", cluster: "SEO" },
  { row: 30, targetCat: "Bisnis & Pemasaran", cluster: "SEO" },
  { row: 31, targetCat: "Bisnis & Pemasaran", cluster: "SEO" },
  { row: 34, targetCat: "Bisnis & Pemasaran", cluster: "SEO" },
  { row: 37, targetCat: "Bisnis & Pemasaran", cluster: "SEO" },
  { row: 38, targetCat: "Bisnis & Pemasaran", cluster: "SEO" },
  { row: 40, targetCat: "Bisnis & Pemasaran", cluster: "SEO" },
  { row: 41, targetCat: "Bisnis & Pemasaran", cluster: "SEO" },
  { row: 43, targetCat: "Bisnis & Pemasaran", cluster: "SEO" },
  { row: 50, targetCat: "Bisnis & Pemasaran", cluster: "SEO" },
  { row: 57, targetCat: "Bisnis & Pemasaran", cluster: "SEO" },
  { row: 62, targetCat: "Bisnis & Pemasaran", cluster: "SEO" },
  { row: 65, targetCat: "Bisnis & Pemasaran", cluster: "SEO" },

  // 16 Accountants -> Bisnis & Pemasaran
  { row: 164, targetCat: "Bisnis & Pemasaran", cluster: "Akuntansi" },
  { row: 166, targetCat: "Bisnis & Pemasaran", cluster: "Akuntansi" },
  { row: 167, targetCat: "Bisnis & Pemasaran", cluster: "Akuntansi" },
  { row: 168, targetCat: "Bisnis & Pemasaran", cluster: "Akuntansi" },
  { row: 169, targetCat: "Bisnis & Pemasaran", cluster: "Akuntansi" },
  { row: 171, targetCat: "Bisnis & Pemasaran", cluster: "Akuntansi" },
  { row: 172, targetCat: "Bisnis & Pemasaran", cluster: "Akuntansi" },
  { row: 173, targetCat: "Bisnis & Pemasaran", cluster: "Akuntansi" },
  { row: 174, targetCat: "Bisnis & Pemasaran", cluster: "Akuntansi" },
  { row: 175, targetCat: "Bisnis & Pemasaran", cluster: "Akuntansi" },
  { row: 176, targetCat: "Bisnis & Pemasaran", cluster: "Akuntansi" },
  { row: 177, targetCat: "Bisnis & Pemasaran", cluster: "Akuntansi" },
  { row: 178, targetCat: "Bisnis & Pemasaran", cluster: "Akuntansi" },
  { row: 179, targetCat: "Bisnis & Pemasaran", cluster: "Akuntansi" },
  { row: 181, targetCat: "Bisnis & Pemasaran", cluster: "Akuntansi" },
  { row: 182, targetCat: "Bisnis & Pemasaran", cluster: "Akuntansi" },

  // 20 Web Development -> Coding & Data
  { row: 326, targetCat: "Coding & Data", cluster: "WebDev" },
  { row: 327, targetCat: "Coding & Data", cluster: "WebDev" },
  { row: 328, targetCat: "Coding & Data", cluster: "WebDev" },
  { row: 334, targetCat: "Coding & Data", cluster: "WebDev" },
  { row: 335, targetCat: "Coding & Data", cluster: "WebDev" },
  { row: 336, targetCat: "Coding & Data", cluster: "WebDev" },
  { row: 337, targetCat: "Coding & Data", cluster: "WebDev" },
  { row: 338, targetCat: "Coding & Data", cluster: "WebDev" },
  { row: 339, targetCat: "Coding & Data", cluster: "WebDev" },
  { row: 342, targetCat: "Coding & Data", cluster: "WebDev" },
  { row: 343, targetCat: "Coding & Data", cluster: "WebDev" },
  { row: 344, targetCat: "Coding & Data", cluster: "WebDev" },
  { row: 345, targetCat: "Coding & Data", cluster: "WebDev" },
  { row: 346, targetCat: "Coding & Data", cluster: "WebDev" },
  { row: 348, targetCat: "Coding & Data", cluster: "WebDev" },
  { row: 350, targetCat: "Coding & Data", cluster: "WebDev" },
  { row: 352, targetCat: "Coding & Data", cluster: "WebDev" },
  { row: 355, targetCat: "Coding & Data", cluster: "WebDev" },
  { row: 356, targetCat: "Coding & Data", cluster: "WebDev" },
  { row: 357, targetCat: "Coding & Data", cluster: "WebDev" },
];

const sourceItems = SELECTED.map((s, idx) => {
  const raw = rowsByNum.get(s.row);
  if (!raw) throw new Error(`Missing source row ${s.row}`);
  return { idx: idx + 1, ...s, raw };
});

const schema = {
  type: "array",
  items: {
    type: "object",
    properties: {
      row: { type: "integer" },
      titleId: { type: "string" },
      titleEn: { type: "string" },
      summaryId: { type: "string" },
      promptId: { type: "string" },
      promptEn: { type: "string" },
    },
    required: ["row", "titleId", "titleEn", "summaryId", "promptId", "promptEn"],
  },
};

const systemInstruction = `Anda adalah kurator & prompt engineer profesional untuk UMKM, akuntan/keuangan, praktisi SEO, dan web developer Indonesia.
Tugas Anda mengubah topik/pertanyaan dasar berbahasa Inggris menjadi prompt aksi AI yang tajam, terstruktur, dan siap pakai.
Aturan ketat:
1. Jangan pernah menyebut kata "ChatGPT" atau "ChatSonic" di prompt hasil—buat agar netral untuk AI apa pun.
2. Gunakan format perintah peran yang jelas: "Bertindaklah sebagai ..." (ID) dan "Act as a ..." (EN).
3. Sertakan format output konkret (tabel, daftar poin langkah demi langkah, contoh kode, metrik, atau template siap pakai).
4. Wajib sertakan minimal 1-3 variabel placeholder di dalam kurung kurawal tunggal seperti {topik_bisnis}, {jenis_usaha}, {target_audiens}, {kota_target}, {periode_laporan}, {bahasa_atau_framework}, {potongan_kode} pada promptId, dan padanan bahasa Inggrisnya pada promptEn seperti {business_topic}, {business_type}, {target_audience}, {target_city}, {reporting_period}, {tech_stack}, {code_snippet}. Jangan gunakan kurung siku [...].
5. Untuk topik Akuntansi, sesuaikan konteks dengan praktik usaha/UMKM Indonesia (pembukuan, arus kas, HPP, kewajiban pajak usaha) bila relevan tanpa mengubah inti keilmuannya.
6. titleId (2-6 kata, profesional), titleEn (2-6 kata), summaryId (1 kalimat singkat menjelaskan manfaat langsungnya untuk user).
7. Kembalikan JSON array sesuai skema dengan nilai row sama persis seperti input.`;

async function processBatch(batch) {
  const inputPayload = batch.map((b) => ({
    row: b.row,
    cluster: b.cluster,
    rawTopic: b.raw,
  }));

  const interaction = await ai.interactions.create({
    model: "gemini-3.5-flash-lite",
    system_instruction: systemInstruction,
    input: JSON.stringify(inputPayload),
    store: false,
    response_format: {
      type: "text",
      mime_type: "application/json",
      schema,
    },
  });

  const parsed = JSON.parse(interaction.output_text || "[]");
  if (!Array.isArray(parsed) || parsed.length !== batch.length) {
    throw new Error(`Batch length mismatch: got ${parsed?.length}, expected ${batch.length}`);
  }
  return parsed;
}

const results = [];
const BATCH_SIZE = 15;
for (let i = 0; i < sourceItems.length; i += BATCH_SIZE) {
  const batch = sourceItems.slice(i, i + BATCH_SIZE);
  console.log(`Processing batch ${i / BATCH_SIZE + 1} (${batch.length} items)...`);
  const out = await processBatch(batch);
  for (const item of out) {
    const meta = sourceItems.find((s) => s.row === item.row);
    if (!meta) throw new Error(`Unknown row returned: ${item.row}`);
    results.push({
      id: `career-${meta.idx}`,
      sourceRow: meta.row,
      titleId: item.titleId.trim(),
      titleEn: item.titleEn.trim(),
      category: meta.targetCat,
      summaryId: item.summaryId.trim(),
      promptId: item.promptId.trim(),
      promptEn: item.promptEn.trim(),
    });
  }
}

results.sort((a, b) => Number(a.id.split("-")[1]) - Number(b.id.split("-")[1]));

// Validate quality
for (const r of results) {
  if (!r.titleId || !r.titleEn || !r.summaryId || !r.promptId || !r.promptEn) {
    throw new Error(`Empty field in ${r.id}`);
  }
  if (!/\{[^}]+\}/.test(r.promptId) || !/\{[^}]+\}/.test(r.promptEn)) {
    throw new Error(`Missing {placeholder} in ${r.id}`);
  }
}

const existing = JSON.parse(fs.readFileSync("src/data/curatedPrompts.json", "utf8"));
const existingIds = new Set(existing.map((x) => x.id));
for (const r of results) {
  if (existingIds.has(r.id)) throw new Error(`Duplicate ID ${r.id}`);
}

const merged = [...existing, ...results];

function toCsv(rows) {
  const headers = ["id", "sourceRow", "titleId", "titleEn", "category", "summaryId", "promptId", "promptEn"];
  const esc = (v) => `"${String(v ?? "").replace(/"/g, '""')}"`;
  const lines = [headers.map(esc).join(",")];
  for (const row of rows) {
    lines.push(headers.map((h) => esc(row[h])).join(","));
  }
  return "\uFEFF" + lines.join("\n");
}

fs.writeFileSync("public/assets/aistudio/Career_SEO_Akuntansi_WebDev_UMKM_id.json", JSON.stringify(results, null, 2));
fs.writeFileSync("public/assets/aistudio/Career_SEO_Akuntansi_WebDev_UMKM_id.csv", toCsv(results), "utf8");
fs.writeFileSync("src/data/curatedPrompts.json", JSON.stringify(merged));
fs.writeFileSync("public/assets/aistudio/Pustaka_Prompt_UMKM_Lengkap_id.csv", toCsv(merged), "utf8");

const cats = {};
for (const x of merged) cats[x.category] = (cats[x.category] || 0) + 1;
console.log("Done! Added:", results.length, "Total merged:", merged.length);
console.log("Categories:", cats);
