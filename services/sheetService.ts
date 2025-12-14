// URLs from your reference code
const SHEET_URL_ITEMS = "https://opensheet.elk.sh/1JUn922dfJ1Yb5xFmMcgAB8RHKON_vPdg7CTZ5yc51G0/Sheet1";
const SHEET_URL_SOP = "https://opensheet.elk.sh/1VcIU7UFgAzxap7MMfjtkGWcNPetN1F3xdLnOouK1ds8/Sheet1";

interface ItemRow {
  "Nama Barang": string;
  "Status Cabin": string;
  "Status Bagasi": string;
  "Penjelasan": string;
  [key: string]: string;
}

interface SopRow {
  "Judul SOP": string;
  "Keterangan SOP": string;
  "Isi SOP": string;
  "DriveKey"?: string;
  [key: string]: string;
}

let items: ItemRow[] = [];
let sops: SopRow[] = [];
let isReady = false;

export const sheetService = {
  initialize: async () => {
    try {
      const [resItems, resSOP] = await Promise.all([
        fetch(SHEET_URL_ITEMS).then(r => r.json()),
        fetch(SHEET_URL_SOP).then(r => r.json())
      ]);

      if (Array.isArray(resItems)) items = resItems;
      if (Array.isArray(resSOP)) sops = resSOP;
      
      isReady = true;
      console.log(`[SheetService] Loaded ${items.length} items and ${sops.length} SOPs.`);
    } catch (error) {
      console.error("[SheetService] Failed to load sheets:", error);
    }
  },

  searchItems: async (query: string) => {
    if (!isReady) await sheetService.initialize();
    
    const q = query.toLowerCase();
    const exactMatches: ItemRow[] = [];
    const partialMatches: { item: ItemRow, score: number }[] = [];

    items.forEach(row => {
      const name = (row["Nama Barang"] || "").toLowerCase().trim();
      if (!name) return;

      if (q === name || name.includes(q)) { // Prioritize matches where query is part of name
        exactMatches.push(row);
      } else {
        // Scoring logic from your reference
        const parts = name.split(/\s+/);
        let score = 0;
        parts.forEach(w => { if (w && q.includes(w)) score++; });
        if (score > 0) partialMatches.push({ item: row, score });
      }
    });

    // Return logic tailored for AI consumption
    if (exactMatches.length > 0) return exactMatches.slice(0, 5); // Return top 5 exact-ish matches
    
    partialMatches.sort((a, b) => b.score - a.score);
    return partialMatches.slice(0, 5).map(p => p.item);
  },

  searchSOP: async (query: string) => {
    if (!isReady) await sheetService.initialize();

    const q = query.toLowerCase();
    const matches: { item: SopRow, score: number }[] = [];

    sops.forEach(row => {
      const judul = (row["Judul SOP"] || "").toLowerCase().trim();
      const ket = (row["Keterangan SOP"] || "").toLowerCase();
      const isi = (row["Isi SOP"] || "").toLowerCase();
      
      if (!judul) return;

      let score = 0;
      if (judul.includes(q)) score += 10;
      if (ket.includes(q)) score += 5;
      if (isi.includes(q)) score += 1;

      if (score > 0) matches.push({ item: row, score });
    });

    matches.sort((a, b) => b.score - a.score);
    return matches.slice(0, 5).map(p => p.item);
  }
};
