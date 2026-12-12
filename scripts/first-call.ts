// Run first: confirms the key works and shows the real response shape and credits.
// Usage: npm run first-call -- https://example-brand.pk
import { client } from "../src/lib/olostep";

const olostep = client();

const url = process.argv[2] ?? "https://www.olostep.com";

const map = await olostep.maps.create({ url, topN: 20 });
console.log("MAP", JSON.stringify(map, null, 2).slice(0, 1200));

const page = await olostep.scrapes.create({ url, formats: ["markdown"] });
console.log("SCRAPE keys", Object.keys(page as object));
console.log("SCRAPE markdown length", (page as any).markdown_content?.length);
