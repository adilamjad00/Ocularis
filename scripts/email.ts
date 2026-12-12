// Send a brand's saved brief by email, or write a preview when no email key is set. No Olostep credits.
// Usage: npm run email -- [brand] [to]
//   Without RESEND_API_KEY, EMAIL_FROM and a recipient it only writes data/email/<brand>.html to open in a browser.
//   Run it after "npm run brief" each morning (for example from Windows Task Scheduler) to deliver the brief.
import { mkdir, writeFile } from "node:fs/promises";
import { brandArg, loadBrand } from "../src/lib/brands";
import { briefEmail } from "../src/lib/email";
import { loadBrief } from "../src/lib/run";

const brand = await loadBrand(brandArg(process.argv[2]));
const to = process.argv[3] ?? process.env.EMAIL_TO;
const brief = await loadBrief(brand.id);
if (!brief) throw new Error(`No brief for ${brand.id}. Run "npm run brief -- ${brand.id}" first.`);

const { subject, html, text } = briefEmail(brand, brief, process.env.SITE_URL ?? "https://nazar-olostep.vercel.app");
await mkdir("data/email", { recursive: true });
await writeFile(`data/email/${brand.id}.html`, html);
console.log(`Subject: ${subject}\nPreview: data/email/${brand.id}.html`);

const key = process.env.RESEND_API_KEY;
const from = process.env.EMAIL_FROM;
if (!key || !from || !to) {
  console.log("Not sent: set RESEND_API_KEY and EMAIL_FROM in .env, and give a recipient, to send it.");
} else {
  if (!/^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(to)) throw new Error("The recipient is not an email address");
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { authorization: `Bearer ${key}`, "content-type": "application/json" },
    body: JSON.stringify({ from, to: [to], subject, html, text }),
    signal: AbortSignal.timeout(30_000),
  });
  // The response body may echo request details; report only the status.
  if (!res.ok) throw new Error(`Email not sent: Resend answered ${res.status}`);
  console.log(`Sent to ${to}`);
}
