import Link from "next/link";
import type { Metadata } from "next";
import { DocSection, DocShell, Note, Table } from "../../_components/doc";
import { fmt, totals, watched } from "../../_components/data";
import { GITHUB } from "../../_components/site";

export const metadata: Metadata = {
  title: "Case study",
  description:
    "How Ocularis was built in a day for the Olostep Agents at Work hackathon: the problem, the pipeline, the gotchas and every credit spent.",
};

const TOC = [
  { id: "brief", label: "The brief" },
  { id: "problem", label: "Problem" },
  { id: "approach", label: "Approach" },
  { id: "flow", label: "The flow" },
  { id: "timeline", label: "Timeline" },
  { id: "behind", label: "Behind the scenes" },
  { id: "usage", label: "Olostep usage" },
  { id: "decisions", label: "Decisions" },
  { id: "next", label: "What's next" },
];

// From the repository's commit history, 12 December 2026 (PKT).
const TIMELINE = [
  { at: "10:47", title: "Scaffold and lock the plan", body: "A one-page plan and a first-hour gate: can Olostep read these stores at all, and at what cost?" },
  { at: "Gate", title: "Measure before building", body: "AI extraction worked but cost 10 credits a product page: about 2,400 a scan. Shopify product feeds gave the same data for 1 credit per store." },
  { at: "16:50", title: "Price watch and morning brief", body: "Feeds into segments, medians and sell-outs; facts into three grounded actions." },
  { at: "17:25", title: "Complaint radar and live trace", body: "Olostep Search for public reviews, model labels from fixed lists, code counts. Run now streams each step. CSV export." },
  { at: "18:39", title: "Any brand, any country", body: "Rival discovery with Olostep Answers, model-built segments, and the Ask agent with five read-only tools." },
  { at: "19:29", title: "Third market and polish", body: "TALA in the UK, follow-up questions, price history, share links, the morning email and a model fallback." },
  { at: "Night", title: "Ocularis", body: "A name, an identity and this site, built on the same saved data." },
];

const GOTCHAS = [
  {
    title: "There is no Pakistan proxy",
    body: "Olostep has no PK country. Scraping from Singapore returns PKR prices for stores that pick currency by location.",
  },
  {
    title: "Feeds charge foreigners more",
    body: "Without &country=PK in the feed URL, some stores (Sana Safinaz) add about 15% for foreign visitors.",
  },
  {
    title: "Text output wraps long lines",
    body: "Raw newlines landed inside JSON strings. The feed parser repairs them before parsing.",
  },
  {
    title: "Gymshark is two stores",
    body: "Its free /meta.json showed gymshark.com is the US store in dollars, and the UK store blocks reads. TALA became the UK brand instead.",
  },
  {
    title: "Two rivals, one id",
    body: "uk.dfyne.com and uk.ryderwear.com both became “uk”, and one silently vanished. Store ids now skip a country prefix only when the host has more labels.",
  },
  {
    title: "Long lists get skipped",
    body: "Given a long list, the model quietly skipped some items. Labelling now runs in batches of 20 and asks again for any missing id.",
  },
  {
    title: "One bad enum sinks the answer",
    body: "Strict structured output rejects the whole response if one value is off. Every enum has an escape value, filtered in code.",
  },
  {
    title: "The brand named itself a rival",
    body: "The smaller model ignored a role field. Returning “our brand” and “rivals” as separate lists fixed it.",
  },
  {
    title: "Testing ate the daily budget",
    body: "Groq's free tier caps each model at 200,000 tokens a day. A middleware now sends a call to a second model when the first hits its cap.",
  },
];

export default async function CaseStudy() {
  const list = await watched();
  const t = totals(list);

  return (
    <DocShell
      kicker="Case study · Olostep “Agents at Work” hackathon"
      title={
        <>
          From one market to three, <em>in a day.</em>
        </>
      }
      lede="How Ocularis went from a feasibility check to an agent watching three countries, for about 230 Olostep credits after that check, and what broke along the way."
      toc={TOC}
    >
      <dl className="not-prose mb-16 grid grid-cols-2 gap-px overflow-hidden rounded-3xl border border-line bg-line sm:grid-cols-4">
        {[
          ["Markets", String(t.brands)],
          ["Stores", String(t.stores)],
          ["Products read", fmt(t.products)],
          ["Credits a scan", "~8"],
        ].map(([k, v]) => (
          <div key={k} className="bg-panel p-6">
            <dt className="font-mono text-[11px] text-subtle">{k}</dt>
            <dd className="mt-2 font-display text-4xl tabular-nums text-fg">{v}</dd>
          </div>
        ))}
      </dl>

      <DocSection id="brief" title="The brief">
        <p>
          Olostep&apos;s hackathon asked for an agent that does real work from live web data. We set ourselves a narrower test:
          would a merchandising team act on what it produces <strong>tomorrow morning</strong>, without checking it by hand?
        </p>
      </DocSection>

      <DocSection id="problem" title="Problem">
        <p>
          Online brands change prices, run sales and sell out daily. Merchandising teams check rival sites by hand, if at all,
          and customer complaints sit unread on review sites. By the time anyone notices, the season has moved on.
        </p>
        <p>
          We started with Pakistani fashion, where no tool does this: prices in rupees, stores that hide them from foreign
          visitors, and segments like 2-piece and 3-piece that no generic taxonomy knows. Then we made it work anywhere.
        </p>
      </DocSection>

      <DocSection id="approach" title="Approach">
        <p>
          <strong>Code does the numbers, the model does the judgement.</strong> Every figure is computed in TypeScript from the
          stores&apos; own feeds and becomes a numbered fact with links. The model sees only facts, picks three actions, and cites
          fact ids. A grounding check throws out any action quoting a number its facts don&apos;t contain.
        </p>
        <p>
          <strong>Measure before you build.</strong> A first-hour gate priced every approach on real stores before any feature
          was written. That gate is why a scan costs 8 credits and not 2,400.
        </p>
        <p>
          <strong>The public site can&apos;t spend.</strong> Scripts spend credits and save plain JSON; the site only reads it.
          Anyone can open the demo, press Run now and ask questions without costing a credit.
        </p>
      </DocSection>

      <DocSection id="flow" title="The flow">
        <div className="not-prose overflow-x-auto rounded-3xl border border-line bg-panel p-6 sm:p-8">
          <ol className="grid min-w-[640px] grid-cols-[repeat(4,1fr)] gap-4 text-sm">
            {[
              { k: "Olostep", items: ["Answers: find rivals", "Scrape: product feeds", "Search: public reviews"], tone: "border-brand/60 bg-brand/10" },
              { k: "Code", items: ["Segments and medians", "Sale depth, sell-outs", "Changes since last scan", "Numbered facts + links"], tone: "border-line-2 bg-canvas/60" },
              { k: "Model", items: ["Labels complaints", "Builds segments", "Picks 3 actions", "Answers questions"], tone: "border-accent/50 bg-accent/5" },
              { k: "Check", items: ["Cited facts exist", "Every number found", "Else: dropped"], tone: "border-good/40 bg-good/5" },
            ].map((col, i) => (
              <li key={col.k} className="relative">
                <div className={`h-full rounded-2xl border p-4 ${col.tone}`}>
                  <p className="font-mono text-[11px] text-subtle">0{i + 1}</p>
                  <p className="mt-1 font-display text-2xl text-fg">{col.k}</p>
                  <ul className="mt-3 space-y-1.5 text-[13px] text-muted">
                    {col.items.map((it) => (
                      <li key={it}>{it}</li>
                    ))}
                  </ul>
                </div>
                {i < 3 && (
                  <span aria-hidden className="absolute -right-3.5 top-1/2 z-10 -translate-y-1/2 font-mono text-accent">
                    →
                  </span>
                )}
              </li>
            ))}
          </ol>
          <p className="mt-6 border-t border-line pt-4 font-mono text-[11px] text-subtle">
            Output: the morning brief, Ask Ocularis, a CSV, the email. All read from saved files.
          </p>
        </div>
      </DocSection>

      <DocSection id="timeline" title="Timeline">
        <ol className="not-prose relative space-y-8 border-l border-line-2 pl-8">
          {TIMELINE.map((e) => (
            <li key={e.title} className="relative">
              <span className="absolute -left-[37px] top-1.5 h-3 w-3 rounded-full border-2 border-accent bg-canvas" aria-hidden />
              <p className="font-mono text-xs text-accent">{e.at}</p>
              <p className="mt-1 font-display text-2xl text-fg">{e.title}</p>
              <p className="mt-1.5 max-w-xl leading-relaxed text-muted">{e.body}</p>
            </li>
          ))}
        </ol>
        <p>
          Every step is a commit in the <a href={GITHUB}>public repository</a>.
        </p>
      </DocSection>

      <DocSection id="behind" title="Behind the scenes">
        <p>Things we only learned by running into them, and what each one changed.</p>
        <ul className="not-prose grid gap-3 sm:grid-cols-2">
          {GOTCHAS.map((g) => (
            <li key={g.title} className="rounded-2xl border border-line bg-panel p-5">
              <p className="font-display text-xl text-fg">{g.title}</p>
              <p className="mt-2 text-[15px] leading-relaxed text-muted">{g.body}</p>
            </li>
          ))}
        </ul>
      </DocSection>

      <DocSection id="usage" title="Olostep usage">
        <Table
          head={["Endpoint", "Used for", "Measured cost"]}
          rows={[
            ["Answers", "Rival discovery with store URLs and sources", "20 credits"],
            ["Scrape (llm_extract)", "Brand profile from its own site", "10 credits"],
            ["Scrape (text)", "Each store's product feed, 250 products", "1 credit per store"],
            ["Search", "Complaint pages with their text", "18 to 25 credits per query"],
            ["Map", "Finding product pages during the gate", "1 credit"],
          ]}
        />
        <Note>
          From the first-hour gate to three live markets: about 230 credits, by our count. Every response is cached on disk, so reruns,
          tests and the public demo cost nothing.
        </Note>
      </DocSection>

      <DocSection id="decisions" title="Decisions">
        <Table
          head={["We chose", "Over", "Because"]}
          rows={[
            ["Product feeds", "AI extraction per page", "Same fields for 1 credit a store instead of 10 a product"],
            ["Facts, then words", "Letting the model analyse", "Arithmetic in code is right every time; the model's isn't"],
            ["Saved JSON", "A database", "One brand is a folder: easy to commit, diff and serve for free"],
            ["Fixed label lists", "Free-form labels", "Scraped text can't steer the model, and counts stay comparable"],
            ["A small agent", "A long chain", "Five read-only tools, 6 steps at most, every number checked"],
          ]}
        />
      </DocSection>

      <DocSection id="next" title="What's next">
        <ul className="list-disc space-y-2 pl-5">
          <li>
            <strong>Leads:</strong> wholesale buyers and stockists worth contacting.
          </li>
          <li>
            <strong>Brand mentions:</strong> press, creators and social posts beyond complaints.
          </li>
          <li>
            <strong>Non-Shopify stores:</strong> once per-page extraction is cheap enough to run daily.
          </li>
        </ul>
        <p>
          Try the <Link href="/brief/limelight">live brief</Link>, or <Link href="/docs">run it on your own market</Link>.
        </p>
      </DocSection>
    </DocShell>
  );
}
