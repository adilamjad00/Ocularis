import type { Brand } from "./brands";
import type { Brief } from "./brief";

// Fact text holds code-made figures, but source labels carry scraped product titles and review quotes:
// everything goes through escape() before it is put into HTML.
const escape = (text: string) =>
  text.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
const safeUrl = (url: string) => (/^https:\/\//.test(url) ? url : null);

// The morning brief as an email: the three actions, each with its facts and up to two source links.
export function briefEmail(brand: Brand, brief: Brief, siteUrl: string) {
  const link = `${siteUrl.replace(/\/$/, "")}/brief/${encodeURIComponent(brand.id)}`;
  const subject = `${brand.name} morning brief: ${brief.actions[0]?.title ?? "no actions today"}`;

  const text = [
    `${brand.name} morning brief (${brand.market}, ${brand.currency})`,
    "",
    ...brief.actions.flatMap((a, i) => [
      `${i + 1}. ${a.title}`,
      `   ${a.why}`,
      ...a.facts.map((f) => `   - ${f.text}`),
      "",
    ]),
    `Full brief, sources and Ask Ocularis: ${link}`,
  ].join("\n");

  const html = `<!doctype html><html><body style="font-family:system-ui,sans-serif;color:#1c1917;max-width:600px;margin:auto">
<p style="color:#2d5bff;font-weight:600;margin:0">Ocularis</p>
<h1 style="font-size:22px;margin:4px 0 16px">${escape(brand.name)} morning brief</h1>
<p style="color:#57534e;font-size:14px">${escape(brand.market)} · prices in ${escape(brand.currency)} · ${brief.stores.length} stores watched</p>
<ol style="padding-left:20px">
${brief.actions
  .map(
    (a) => `<li style="margin-bottom:16px"><strong>${escape(a.title)}</strong><br>${escape(a.why)}
<ul style="color:#57534e;font-size:14px">${a.facts
      .map((f) => {
        const sources = f.links
          .slice(0, 2)
          .flatMap((l) => (safeUrl(l.url) ? [`<a href="${escape(l.url)}" style="color:#b45309">${escape(l.label.slice(0, 90))}</a>`] : []))
          .join(" · ");
        return `<li>${escape(f.text)}${sources ? `<br>${sources}` : ""}</li>`;
      })
      .join("")}</ul></li>`,
  )
  .join("\n")}
</ol>
<p><a href="${escape(link)}" style="background:#2d5bff;color:#ffffff;padding:10px 16px;border-radius:6px;text-decoration:none;font-weight:600">Open the full brief</a></p>
<p style="color:#78716c;font-size:12px">Every figure is computed from the stores' own product feeds and public reviews. Ask Ocularis questions on the page.</p>
</body></html>`;

  return { subject, text, html };
}
