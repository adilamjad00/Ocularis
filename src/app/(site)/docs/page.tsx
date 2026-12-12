import Link from "next/link";
import type { Metadata } from "next";
import { Code, DocSection, DocShell, Note, Table } from "../../_components/doc";
import { GITHUB } from "../../_components/site";

export const metadata: Metadata = {
  title: "Docs",
  description: "Run Ocularis yourself: set up, add a brand anywhere, the daily run, the HTTP API and what each step costs.",
};

const TOC = [
  { id: "overview", label: "Overview" },
  { id: "quickstart", label: "Quick start" },
  { id: "add-a-brand", label: "Add a brand" },
  { id: "daily", label: "The daily run" },
  { id: "concepts", label: "Concepts" },
  { id: "ask", label: "Ask Ocularis" },
  { id: "api", label: "HTTP API" },
  { id: "config", label: "Configuration" },
  { id: "costs", label: "Costs" },
  { id: "limits", label: "Limits" },
];

export default function Docs() {
  return (
    <DocShell
      kicker="Docs"
      title={
        <>
          Run Ocularis <em>on your own market.</em>
        </>
      }
      lede="Everything you need to point Ocularis at a brand, scan its rivals each morning and serve the brief: commands, data layout, API and the cost of every step."
      toc={TOC}
    >
      <DocSection id="overview" title="Overview">
        <p>
          Ocularis is a Next.js app plus a handful of command-line scripts. The scripts spend{" "}
          <a href="https://www.olostep.com">Olostep</a> credits to read the web and save what they find under{" "}
          <code>data/brands/&lt;id&gt;/</code>. The site only reads those files, so serving it costs nothing.
        </p>
        <Table
          head={["Stage", "Who does it", "Output"]}
          rows={[
            ["Find rivals", "Olostep Answers, then the owner edits the list", "stores.json"],
            ["Read catalogs", "Olostep Scrape of each store's product feed", "snapshots/<time>.json"],
            ["Hear customers", "Olostep Search, then the model labels each snippet", "pains.json"],
            ["Compute facts", "Plain TypeScript: medians, sale depth, sell-outs, changes", "numbered facts"],
            ["Write the brief", "The model picks and words three actions; code checks them", "brief.json"],
          ]}
        />
      </DocSection>

      <DocSection id="quickstart" title="Quick start">
        <p>
          You need Node 22 or newer, an Olostep API key and a Groq API key. Clone the{" "}
          <a href={GITHUB}>repository</a>, then:
        </p>
        <Code label="PowerShell or any shell">{`Copy-Item .env.example .env   # then fill in the keys
npm install
npm run scan                  # snapshot Limelight and its rivals, about 10 credits
npm run radar                 # complaint themes, about 60 credits the first time
npm run brief                 # write data/brands/limelight/brief.json
npm run dev                   # open http://localhost:3000`}</Code>
        <Note>
          Every Olostep response is cached on disk in <code>data/cache/</code>, so repeating a command costs nothing. Catalog
          reads are cached per hour.
        </Note>
      </DocSection>

      <DocSection id="add-a-brand" title="Add a brand anywhere">
        <p>
          Give <code>scout</code> the brand&apos;s website, the country whose prices you want, the currency, and{" "}
          <code>types</code> so the model builds segments from the stores&apos; own product types. Correct the rival list with{" "}
          <code>--add</code> and <code>--drop</code>.
        </p>
        <Note>
          No terminal needed to try it: <Link href="/try">Try it on your store</Link> runs the same steps on your own
          Olostep key and shows the brief in your browser.
        </Note>
        <Code label="ColourPop, United States">{`npm run scout -- https://colourpop.com US USD types --add https://kyliecosmetics.com --drop ulta
npm run scan -- colourpop
npm run radar -- colourpop 1   # one search, about 20 credits
npm run brief -- colourpop`}</Code>
        <p>
          Before spending credits on a store, open its <code>/products.json</code> and <code>/meta.json</code> in a browser:
          both are free. The first proves the catalog can be read; the second shows the store&apos;s real country and
          currency.
        </p>
        <Table
          head={["Command", "What it does", "Credits"]}
          rows={[
            [<code key="a">scout -- &lt;url&gt; [CC] [CUR] [titles|types]</code>, "Brand profile and rival list", "~30"],
            [<code key="b">scan [-- &lt;brand&gt;]</code>, "Snapshot every store, print prices and changes", "1 per store"],
            [<code key="c">radar [-- &lt;brand&gt; [1|3]]</code>, "Complaint themes from public reviews", "~20 per search"],
            [<code key="d">brief [-- &lt;brand&gt;]</code>, "Facts plus model-written actions", "0"],
            [<code key="e">email -- &lt;brand&gt; [to]</code>, "Brief as an email; sends through Resend when keyed", "0"],
          ]}
        />
      </DocSection>

      <DocSection id="daily" title="The daily run">
        <p>
          Run <code>scan</code> then <code>brief</code> each morning, for example from Windows Task Scheduler or cron. The brief
          compares with the newest snapshot at least 6 hours older, so overnight changes (new listings, price cuts, sell-outs,
          restocks) become facts the model can act on.
        </p>
        <Code label="Each morning">{`npm run scan -- limelight
npm run brief -- limelight
npm run email -- limelight you@example.com   # optional`}</Code>
        <p>
          On the brief page, <strong>Run now</strong> streams the same pipeline step by step. On a public deploy it replays the
          saved scan and spends no credits; set <code>LIVE_SCAN=1</code> locally to read the stores live.
        </p>
      </DocSection>

      <DocSection id="concepts" title="Concepts">
        <p>
          <strong>Brand folder.</strong> Each watched brand lives in <code>data/brands/&lt;id&gt;/</code>:{" "}
          <code>brand.json</code>, <code>stores.json</code>, <code>segments.json</code>, <code>snapshots/</code>,{" "}
          <code>pains.json</code> and <code>brief.json</code>. Ids are checked against <code>/^[a-z0-9-]&#123;1,40&#125;$/</code>{" "}
          before they touch a path.
        </p>
        <p>
          <strong>Segments.</strong> Prices only compare within like products. Limelight uses fashion rules on product titles
          (kurta, 2-piece, 3-piece and so on). Other brands use <code>types</code>: the model proposes 8 to 12 segment names
          from all stores&apos; product types, then assigns each type from that fixed list, and code keeps the ten largest.
        </p>
        <p>
          <strong>Facts.</strong> Code turns each snapshot into numbered facts such as &ldquo;Beechtree has 118 of 250 newest
          listings sold out&rdquo;. Each fact carries links to the products closest to the figure, so a reader can check it.
        </p>
        <p>
          <strong>Grounding.</strong> The model returns actions that cite fact ids. Any action citing a missing fact, or
          containing a number (digits or number words from two to twenty) its facts don&apos;t contain, is dropped. Scraped
          text such as product titles only ever appears in link labels, never in prompts as instructions.
        </p>
      </DocSection>

      <DocSection id="ask" title="Ask Ocularis">
        <p>
          A tool-using agent answers questions over the saved scan, up to 6 steps, with five read-only tools. It never calls
          Olostep. Every figure in its answer must appear in a tool result; if one doesn&apos;t, it retries once, then shows the
          answer with a warning.
        </p>
        <Table
          head={["Tool", "Returns"]}
          rows={[
            [<code key="1">store_overview</code>, "The brand and its rivals apart: products, on sale, median discount, sold out"],
            [<code key="2">price_gaps</code>, "The brand's median in-stock price against rivals, per segment"],
            [<code key="3">find_products</code>, "Up to 8 products, filtered and sorted, with prices, stock and links"],
            [<code key="4">complaints</code>, "Complaint themes with counts and sample quotes"],
            [<code key="5">changes</code>, "New products, price moves, sell-outs and restocks since the last scan"],
          ]}
        />
      </DocSection>

      <DocSection id="api" title="HTTP API">
        <p>
          All three routes read saved data. Streams are newline-delimited JSON: one event per line.
        </p>
        <Code label="POST /api/ask">{`// request
{ "brand": "wearetala", "question": "Which rival has the most products sold out?",
  "history": [] }            // up to 2 earlier { question, answer } turns

// stream
{"type":"tool","name":"store_overview","input":{},"summary":"our brand and 6 rivals","ms":1}
{"type":"answer","text":"…","links":[],"unchecked":[],"model":"openai/gpt-oss-120b","seconds":0.8}`}</Code>
        <Code label="POST /api/run?brand=<id>">{`{"type":"step","label":"Read 10 stores","detail":"…","ms":1200,"credits":0}
{"type":"step","label":"Compare prices and stock","detail":"…","ms":40,"credits":0}
{"type":"done","brief":{ … },"credits":0}`}</Code>
        <Code label="GET /api/prices?brand=<id>">{`segment,Limelight (PKR),rivals median,gap %,Beechtree,…
kurta/shirt,3519,5870,-40,4290,…`}</Code>
        <Table
          head={["Status", "Meaning"]}
          rows={[
            ["400", "Question shorter than 3 or longer than 300 characters"],
            ["404", "Unknown brand"],
            ["429", "Another question is being answered; one every 5 seconds per server"],
          ]}
        />
      </DocSection>

      <DocSection id="config" title="Configuration">
        <Table
          head={["Variable", "Purpose"]}
          rows={[
            [<code key="1">OLOSTEP_API_KEY</code>, "Olostep API key, used by the scripts only"],
            [<code key="2">AI_MODEL</code>, "Groq model id, for example openai/gpt-oss-120b"],
            [<code key="3">AI_FALLBACK_MODEL</code>, "Used when AI_MODEL reaches Groq's daily token cap (default openai/gpt-oss-20b)"],
            [<code key="4">AI_PROVIDER_KEY</code>, "Groq API key"],
            [<code key="5">LIVE_SCAN</code>, "1 lets Run now read stores live. Leave unset on a public site"],
            [<code key="8">TRY_CACHE</code>, "Local only: 1 lets Try it on your store reuse the disk cache while testing"],
            [<code key="6">RESEND_API_KEY, EMAIL_FROM, EMAIL_TO</code>, "Optional: send the morning email"],
            [<code key="7">SITE_URL</code>, "Public address used in emails and link previews"],
          ]}
        />
      </DocSection>

      <DocSection id="costs" title="Costs">
        <Table
          head={["Step", "Measured cost"]}
          rows={[
            ["Full scan, 10 stores, 2,499 products", "10 Olostep credits"],
            ["Rival discovery (Answers)", "20 credits, about 17 seconds"],
            ["Complaint search, 5 pages", "18 to 25 credits"],
            ["New brand in a new country, end to end", "about 55 credits"],
            ["Brief from a scan", "0 credits, 2.5 to 7 seconds on Groq"],
            ["Ask Ocularis answer", "0 credits, about 1 to 3 seconds"],
          ]}
        />
        <p>
          A daily scan plus a weekly complaint check comes to roughly 500 credits a month per brand. See the{" "}
          <Link href="/hackathon#usage">case study</Link> for how each figure was measured.
        </p>
      </DocSection>

      <DocSection id="limits" title="Limits">
        <ul className="list-disc space-y-2 pl-5">
          <li>Each feed returns a store&apos;s newest 250 products, so figures describe new listings, not the whole catalog.</li>
          <li>The catalog reader needs a Shopify store. Khaadi, Sapphire and Ulta aren&apos;t, so they aren&apos;t compared.</li>
          <li>Premium rivals pull the median up, so a large gap isn&apos;t automatically a problem.</li>
          <li>The complaint radar reads a handful of pages: counts show what was found, not how common a problem is.</li>
          <li>The grounding check stops invented figures, not weak advice.</li>
        </ul>
      </DocSection>
    </DocShell>
  );
}
